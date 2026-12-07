const APP_TITLE = 'ระบบสารสนเทศสำหรับศูนย์ตาดีกา';
const SHEET_NAME = 'Menus';
const PROP_SPREADSHEET_ID = 'TADEKA_SPREADSHEET_ID';
const PROP_ADMIN_PASSWORD = 'TADEKA_ADMIN_PASSWORD';

/**
 * Google Apps Script API สำหรับเว็บไซต์ที่โฮสต์บน GitHub Pages
 * ใช้ JSONP เพื่อให้หน้าเว็บ Static เรียก API ข้ามโดเมนได้
 */
function doGet(e) {
  const p = (e && e.parameter) ? e.parameter : {};
  const callback = String(p.callback || '');
  if (!/^[A-Za-z_$][0-9A-Za-z_$.[\]]*$/.test(callback)) {
    return ContentService.createTextOutput('กรุณาเรียก API ผ่านหน้าเว็บไซต์')
      .setMimeType(ContentService.MimeType.TEXT);
  }

  try {
    const action = String(p.action || 'getMenus');
    let result;
    switch (action) {
      case 'getMenus':
        result = { success: true, menus: getMenus_() };
        break;
      case 'login':
        result = login_(p.password || '');
        break;
      case 'saveMenu':
        result = saveMenu_(p.token || '', JSON.parse(p.data || '{}'));
        break;
      case 'deleteMenu':
        result = deleteMenu_(p.token || '', p.id || '');
        break;
      case 'changePassword':
        result = changePassword_(p.token || '', p.password || '');
        break;
      default:
        throw new Error('ไม่รู้จักคำสั่ง API');
    }
    return jsonp_(callback, result);
  } catch (err) {
    return jsonp_(callback, { success: false, error: err.message || String(err) });
  }
}

function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(PROP_SPREADSHEET_ID);
  let ss;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('ฐานข้อมูลระบบสารสนเทศศูนย์ตาดีกา');
    props.setProperty(PROP_SPREADSHEET_ID, ss.getId());
  }
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['id','name','url','icon','category','sort','active','createdAt']);
    sheet.setFrozenRows(1);
    sheet.getRange(1,1,1,8).setFontWeight('bold').setBackground('#164b3b').setFontColor('#ffffff');
    sheet.setColumnWidths(1,8,150);
    sheet.setColumnWidth(2,220);
    sheet.setColumnWidth(3,320);
  }
  if (!props.getProperty(PROP_ADMIN_PASSWORD)) {
    props.setProperty(PROP_ADMIN_PASSWORD, 'Tadeka@2027');
  }
  Logger.log('Spreadsheet: ' + ss.getUrl());
  return 'ตั้งค่าเรียบร้อย: ' + ss.getUrl();
}

function getMenus_() {
  const sh = getSheet_(), values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  return values.slice(1).filter(r => r[0] && String(r[6]).toLowerCase() !== 'false')
    .map(r => ({id:String(r[0]),name:String(r[1]||''),url:String(r[2]||''),
      icon:String(r[3]||'link'),category:String(r[4]||'ทั่วไป'),sort:Number(r[5]||0)}))
    .sort((a,b)=>a.sort-b.sort);
}

function login_(password) {
  const expected = PropertiesService.getScriptProperties().getProperty(PROP_ADMIN_PASSWORD);
  if (!expected) throw new Error('ยังไม่ได้ตั้งค่าระบบ กรุณารัน setup()');
  if (String(password) !== expected) throw new Error('รหัสผ่านไม่ถูกต้อง');
  const token = Utilities.getUuid();
  CacheService.getScriptCache().put('admin_' + token, '1', 21600);
  return {success:true,token:token};
}

function saveMenu_(token, menu) {
  requireAdmin_(token);
  if (!menu || !String(menu.name||'').trim()) throw new Error('กรุณากรอกชื่อเมนู');
  const url = String(menu.url||'').trim();
  if (!/^https?:\/\//i.test(url)) throw new Error('URL ต้องขึ้นต้นด้วย http:// หรือ https://');
  const sh=getSheet_(), rows=sh.getDataRange().getValues();
  const id=menu.id?String(menu.id):Utilities.getUuid();
  const index=rows.findIndex((r,i)=>i>0 && String(r[0])===id);
  const row=[id,String(menu.name).trim(),url,String(menu.icon||'link'),
    String(menu.category||'ทั่วไป').trim(),Number(menu.sort||0),true,new Date()];
  if(index>0) sh.getRange(index+1,1,1,row.length).setValues([row]); else sh.appendRow(row);
  return {success:true,menus:getMenus_()};
}

function deleteMenu_(token,id) {
  requireAdmin_(token);
  const sh=getSheet_(), rows=sh.getDataRange().getValues();
  const index=rows.findIndex((r,i)=>i>0 && String(r[0])===String(id));
  if(index<1) throw new Error('ไม่พบเมนูที่ต้องการลบ');
  sh.deleteRow(index+1);
  return {success:true,menus:getMenus_()};
}

function changePassword_(token,password) {
  requireAdmin_(token);
  if(String(password).length<8) throw new Error('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
  PropertiesService.getScriptProperties().setProperty(PROP_ADMIN_PASSWORD,String(password));
  return {success:true};
}

function requireAdmin_(token) {
  if(!token || CacheService.getScriptCache().get('admin_'+token)!=='1')
    throw new Error('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
}
function getSheet_() {
  const id=PropertiesService.getScriptProperties().getProperty(PROP_SPREADSHEET_ID);
  if(!id) throw new Error('ยังไม่ได้ตั้งค่าฐานข้อมูล กรุณารัน setup()');
  const ss=SpreadsheetApp.openById(id);
  let sh=ss.getSheetByName(SHEET_NAME);
  if(!sh) { sh=ss.insertSheet(SHEET_NAME); sh.appendRow(['id','name','url','icon','category','sort','active','createdAt']); }
  return sh;
}
function jsonp_(callback,data) {
  const safe=callback.replace(/[^\w$.[\]]/g,'');
  return ContentService.createTextOutput(safe+'('+JSON.stringify(data)+');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}
