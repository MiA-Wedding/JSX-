#target photoshop

// ===== CINO Resize DPI Tool v3.0 =====
var win = new Window("dialog", "CINO - Resize options tool");
win.orientation = "column";
win.alignChildren = ["fill", "top"];
win.spacing = 10;

// Nhóm chọn tỉ lệ giảm DPI
var resizeGroup = win.add("group");
resizeGroup.orientation = "row";
resizeGroup.add("statictext", undefined, "Giảm DPI ↓");

var resizeDropdown = resizeGroup.add("dropdownlist", undefined, [
    "0%   ~   1 px/inch",
    "10%  ~  30 px/inch",
    "20%  ~  61 px/inch",
    "30%  ~  91 px/inch",
    "40%  ~ 121 px/inch",
    "50%  ~ 151 px/inch",
    "60%  ~ 181 px/inch",
    "70%  ~ 211 px/inch",
    "80%  ~ 241 px/inch",
    "90%  ~ 271 px/inch",
    "100% ~ 300 px/inch"
]);
resizeDropdown.selection = 5; // 50%

// Checkbox tạo thư mục con
var checkbox = win.add("checkbox", undefined, "Tự tạo thư mục con trong thư mục gốc");
checkbox.value = true;

// Nút chọn thư mục
var folderBtn = win.add("button", undefined, "📁 Chọn thư mục...");
var selectedFolder = null;

// Hiển thị tiến trình rõ ràng
var progressText = win.add("statictext", undefined, "Đang chờ...", { multiline: true });
progressText.preferredSize.height = 40;
progressText.justify = "center";

// Nhóm nút dưới cùng
var btnGroup = win.add("group");
btnGroup.orientation = "row";
btnGroup.alignment = "center";

var startBtn = btnGroup.add("button", undefined, "🚀 Bắt đầu");
var closeBtn = btnGroup.add("button", undefined, "❌ Đóng");

// Chọn thư mục
folderBtn.onClick = function () {
    selectedFolder = Folder.selectDialog("Chọn thư mục ảnh cần resize");
    if (selectedFolder) {
        folderBtn.text = "📁 Đã chọn: " + decodeURI(selectedFolder.name);
    } else {
        folderBtn.text = "📁 Chọn thư mục cần resize";
    }
};

// Tính DPI & tỉ lệ resize dựa theo % đã chọn
function getTargetDPIandScale(index) {
    var percentList = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    var percent = percentList[index];
    var dpi = 1 + (percent * 299 / 100);
    var scale = dpi / 300.0; // tỉ lệ dựa trên 300 DPI gốc
    return { dpi: dpi, scale: scale };
}

// Resize ảnh với DPI và thay đổi kích thước thật
startBtn.onClick = function () {
    if (!selectedFolder) {
        alert("⚠️ Vui lòng chọn thư mục ảnh cần resize trước.");
        return;
    }

    var setting = getTargetDPIandScale(resizeDropdown.selection.index);
    var dpi = Math.round(setting.dpi);
    var scale = setting.scale;

    var inputFolder = selectedFolder;
    var outputFolder = new Folder(inputFolder + "/CINO Resize");
    if (!outputFolder.exists) outputFolder.create();

    var files = inputFolder.getFiles(/\.(jpg|jpeg|png|tif|tiff)$/i);
    if (files.length === 0) {
        alert("Không tìm thấy ảnh hợp lệ trong thư mục.");
        return;
    }

    var total = files.length;

    for (var i = 0; i < total; i++) {
        var file = files[i];
        if (!(file instanceof File)) continue;

        var doc = open(file);

        // Tính size mới theo tỉ lệ
        var newWidth = doc.width.as("px") * scale;
        var newHeight = doc.height.as("px") * scale;

        doc.resizeImage(UnitValue(newWidth, "px"), UnitValue(newHeight, "px"), dpi, ResampleMethod.BICUBIC);

        var saveFile = new File(outputFolder + "/" + doc.name);
        var opts = new JPEGSaveOptions();
        opts.quality = 10;
        doc.saveAs(saveFile, opts, true);
        doc.close(SaveOptions.DONOTSAVECHANGES);

        progressText.text = "Đang xử lý: " + (i + 1) + "/" + total + " ảnh...";
        app.refresh();
    }

    progressText.text = "✅ Đã hoàn thành " + total + "/" + total + " ảnh!";
    alert("✅ Resize hoàn tất!\n\nHoàn thành: " + total + "/" + total + " ảnh.");
    win.close();
};

// Đóng bảng
closeBtn.onClick = function () {
    win.close();
};

win.center();
win.show();
