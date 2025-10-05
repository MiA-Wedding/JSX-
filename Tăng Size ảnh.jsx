#target photoshop

// ===== CINO Increase DPI 5 Mức Tool =====
var win = new Window("dialog", "CINO - Increase DPI Tool (5 Mức)");
win.orientation = "column";
win.alignChildren = ["fill", "top"];
win.spacing = 10;

// Nhóm chọn mức tăng DPI
var resizeGroup = win.add("group");
resizeGroup.orientation = "row";
resizeGroup.add("statictext", undefined, "Chọn mức DPI ↑");

var resizeDropdown = resizeGroup.add("dropdownlist", undefined, [
    "Mức 1: 118 DPI ~ x1.64",
    "Mức 2: 163 DPI ~ x2.26",
    "Mức 3: 209 DPI ~ x2.90",
    "Mức 4: 254 DPI ~ x3.53",
    "Mức 5: 300 DPI ~ x4.17"
]);
resizeDropdown.selection = 4; // mặc định Mức 5

// Checkbox tạo thư mục con
var checkbox = win.add("checkbox", undefined, "Tự tạo thư mục con trong thư mục gốc");
checkbox.value = true;

// Nút chọn thư mục
var folderBtn = win.add("button", undefined, "📁 Chọn thư mục...");
var selectedFolder = null;

// Hiển thị tiến trình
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
    selectedFolder = Folder.selectDialog("Chọn thư mục ảnh cần tăng DPI");
    if (selectedFolder) {
        folderBtn.text = "📁 Đã chọn: " + decodeURI(selectedFolder.name);
    } else {
        folderBtn.text = "📁 Chọn thư mục cần tăng DPI";
    }
};

// Lấy DPI & tỉ lệ theo mức đã chọn
function getTargetDPIandScale(index) {
    var dpis = [118, 163, 209, 254, 300];
    var dpi = dpis[index];
    var scale = dpi / 72; // so với DPI gốc 72
    return { dpi: dpi, scale: scale };
}

// Resize ảnh
startBtn.onClick = function () {
    if (!selectedFolder) {
        alert("⚠️ Vui lòng chọn thư mục ảnh trước.");
        return;
    }

    var setting = getTargetDPIandScale(resizeDropdown.selection.index);
    var dpi = Math.round(setting.dpi);
    var scale = setting.scale;

    var inputFolder = selectedFolder;
    var outputFolder = new Folder(inputFolder + "/CINO Increase DPI");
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

        // Resize theo tỉ lệ DPI mới
        var newWidth = doc.width.as("px") * scale;
        var newHeight = doc.height.as("px") * scale;

        doc.resizeImage(UnitValue(newWidth, "px"), UnitValue(newHeight, "px"), dpi, ResampleMethod.BICUBIC);

        // Lưu ảnh
        var saveFile = new File(outputFolder + "/" + doc.name);
        var opts = new JPEGSaveOptions();
        opts.quality = 12;
        doc.saveAs(saveFile, opts, true);
        doc.close(SaveOptions.DONOTSAVECHANGES);

        progressText.text = "Đang xử lý: " + (i + 1) + "/" + total + " ảnh...";
        app.refresh();
    }

    progressText.text = "✅ Hoàn tất " + total + "/" + total + " ảnh!";
    alert("✅ Tăng DPI & resize hoàn tất!\n\nHoàn thành: " + total + "/" + total + " ảnh.");
    win.close();
};

// Đóng bảng
closeBtn.onClick = function () {
    win.close();
};

win.center();
win.show();
