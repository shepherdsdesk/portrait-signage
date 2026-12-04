// 사무실 보드 ← 맥 캘린더 동기화 (macOS JavaScript for Automation)
// install.sh가 __KEY__ 등을 채워서 OfficeBoardSync.app으로 만듭니다. 5분마다 실행됩니다.
ObjC.import('EventKit');
ObjC.import('Foundation');

var KEY = '__KEY__';
var PROJECT = '__PROJECT__';
var API = '__API__';
var DAYS = 30;          // 오늘부터 30일 일정
var CALENDARS = [];     // 비워 두면 모든 캘린더. 예: ['사무실 보드']

function logLine(msg) {
  try {
    var path = $('~/Library/Logs/OfficeBoardSync.log').stringByExpandingTildeInPath.js;
    var line = new Date().toISOString() + ' ' + msg + '\n';
    var fm = $.NSFileManager.defaultManager;
    if (!fm.fileExistsAtPath(path)) $('').writeToFileAtomicallyEncodingError(path, true, $.NSUTF8StringEncoding, null);
    var fh = $.NSFileHandle.fileHandleForWritingAtPath(path);
    fh.seekToEndOfFile;
    fh.writeData($(line).dataUsingEncoding($.NSUTF8StringEncoding));
    fh.closeFile;
  } catch (e) {}
}

function q(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }

function ensureAccess() {
  var status = $.EKEventStore.authorizationStatusForEntityType(0);   // 0 = 일정
  if (status === 3) return true;                                     // 3 = 허용됨
  if (status !== 0) { logLine('캘린더 접근이 허용되지 않음 (상태 ' + status + ') — 시스템 설정 > 개인정보 보호 > 캘린더에서 OfficeBoardSync를 허용하세요'); return false; }
  var store = $.EKEventStore.alloc.init;
  var done = false;
  var cb = function (granted, err) { done = true; };
  if (store.respondsToSelector('requestFullAccessToEventsWithCompletion:')) store.requestFullAccessToEventsWithCompletion(cb);
  else store.requestAccessToEntityTypeCompletion(0, cb);
  for (var i = 0; i < 1200 && !done; i++) $.NSRunLoop.currentRunLoop.runUntilDate($.NSDate.dateWithTimeIntervalSinceNow(0.1));
  return $.EKEventStore.authorizationStatusForEntityType(0) === 3;
}

function run() {
  if (!ensureAccess()) return;
  var store = $.EKEventStore.alloc.init;
  var all = store.calendarsForEntityType(0), cals = [];
  for (var i = 0; i < all.count; i++) {
    var c = all.objectAtIndex(i);
    if (!CALENDARS.length || CALENDARS.indexOf(c.title.js) >= 0) cals.push(c);
  }
  var start = $.NSCalendar.currentCalendar.startOfDayForDate($.NSDate.date);
  var end = start.dateByAddingTimeInterval(DAYS * 86400);
  var events = store.eventsMatchingPredicate(store.predicateForEventsWithStartDateEndDateCalendars(start, end, $(cals)));

  var df = $.NSDateFormatter.alloc.init;
  df.locale = $.NSLocale.localeWithLocaleIdentifier('en_US_POSIX');
  df.dateFormat = 'yyyy-MM-dd|HH:mm';
  var lines = [];
  for (var j = 0; j < events.count; j++) {
    var e = events.objectAtIndex(j);
    var title = e.title.isNil() ? '' : e.title.js;
    title = title.replace(/[\r\n|]+/g, ' ').trim();
    var endHm = $.NSDateFormatter.alloc.init; endHm.locale = df.locale; endHm.dateFormat = 'HH:mm';
    lines.push(df.stringFromDate(e.startDate).js + '|' + title + '|' + (e.isAllDay ? '예' : '아니요') + '|' + (e.isAllDay ? '' : endHm.stringFromDate(e.endDate).js));
  }

  var body = JSON.stringify({ fields: { calText: { stringValue: lines.join('\n') }, calAt: { stringValue: new Date().toISOString() } } });
  var tmp = $.NSTemporaryDirectory().js + 'officeboard-sync.json';
  $(body).writeToFileAtomicallyEncodingError(tmp, true, $.NSUTF8StringEncoding, null);
  var url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/boards/' + KEY +
    '/data/dash?updateMask.fieldPaths=calText&updateMask.fieldPaths=calAt&key=' + API;
  var app = Application.currentApplication();
  app.includeStandardAdditions = true;
  var code = app.doShellScript('/usr/bin/curl -sS -m 20 -o /dev/null -w "%{http_code}" -X PATCH -H "Content-Type: application/json" --data-binary @' + q(tmp) + ' ' + q(url));
  logLine('일정 ' + lines.length + '개 보냄 → ' + code);
}
