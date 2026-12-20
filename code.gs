function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var timeStamp = new Date();
  
  try {
    var rawData = JSON.parse(e.postData.contents);
    var items = Array.isArray(rawData) ? rawData : [rawData];
    
    var firstItem = items[0];
    var action = firstItem.action || "khaibao"; // Default for backwards compat
    
    if (action === "gopy") {
      var sheetGopY = ss.getSheetByName("Data_GopY");
      if (!sheetGopY) {
        sheetGopY = ss.insertSheet("Data_GopY");
      }
      if (sheetGopY.getLastRow() === 0) {
        sheetGopY.getRange(1, 1, 1, 5).setValues([["Phòng KD", "Tên sale", "Số điện thoại", "Nội dung góp ý", "Thời gian gửi"]]).setFontWeight("bold");
      }
      var rowsToInsert = [];
      for (var i = 0; i < items.length; i++) {
        rowsToInsert.push([items[i].team, items[i].sale, items[i].sdt, items[i].noiDung, timeStamp]);
      }
      sheetGopY.getRange(sheetGopY.getLastRow() + 1, 1, rowsToInsert.length, 5).setValues(rowsToInsert);
      
    } else {
      var sheetKhaiBao = ss.getSheetByName("Data_KhaiBao");
      if (!sheetKhaiBao) {
        sheetKhaiBao = ss.insertSheet("Data_KhaiBao");
      }
      if (sheetKhaiBao.getLastRow() === 0) {
        var headers = [
          "Mã căn", "Phòng KD (Bán thực tế)", "Tên sale bán thực tế", 
          "Phòng KD (Đứng số)", "Tên sale đứng số", "Loại đối tác", "Tên đối tác", "Cơ chế đối tác", 
          "Cơ chế GĐ khối", "Cơ chế GDKD", "Cơ chế sale", "Thời gian gửi"
        ];
        sheetKhaiBao.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
      }
      
      var rowsToInsert = [];
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        rowsToInsert.push([
          item.maCan, 
          item.phongKinhDoanhThucTe, 
          item.saleThucTe,
          item.phongKinhDoanhDungSo, 
          item.saleDungSo, 
          item.loaiDoiTac || "", 
          item.tenDoiTac || "", 
          parseNum(item.coCheDoiTac), 
          parseNum(item.coCheGdKhoi), 
          parseNum(item.coCheGdkd), 
          parseNum(item.coCheSale), 
          timeStamp
        ]);
      }
      if (rowsToInsert.length > 0) {
        sheetKhaiBao.getRange(sheetKhaiBao.getLastRow() + 1, 1, rowsToInsert.length, rowsToInsert[0].length).setValues(rowsToInsert);
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({"status": "success"})).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({"status": "error", "message": error.toString()})).setMimeType(ContentService.MimeType.JSON);
  }
}

function parseNum(val) {
  if (val === "" || val === null || val === undefined) return "";
  if (typeof val === "number") return val;
  var str = val.toString().trim().replace(/,/g, '.');
  var num = parseFloat(str);
  return isNaN(num) ? val : num;
}

function doOptions(e) {
  return ContentService.createTextOutput("");
}

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("DB");
  
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ "status": "error", "message": "Không tìm thấy trang tính tên DB" })).setMimeType(ContentService.MimeType.JSON);
  }
  
  var data = sheet.getDataRange().getValues();
  var db = {};
  
  // Dòng 1 là tiêu đề, dữ liệu từ dòng 2
  for (var i = 1; i < data.length; i++) {
    var staffName = data[i][0] ? data[i][0].toString().trim() : "";
    var teamName = data[i][1] ? data[i][1].toString().trim() : "";
    
    if (staffName && teamName) {
      if (!db[teamName]) {
        db[teamName] = [];
      }
      db[teamName].push(staffName);
    }
  }
  
  return ContentService.createTextOutput(JSON.stringify({ "status": "success", "data": db })).setMimeType(ContentService.MimeType.JSON);
}
