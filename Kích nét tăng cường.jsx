#target photoshop

// Giao diện nhỏ gọn, màu chuẩn Photoshop
var win = new Window("dialog", "CINO - enhanced strokes");
win.orientation = "column";
win.alignChildren = ["center", "top"];
win.spacing = 10;
win.margins = 20;

// Tiêu đề
var title = win.add("statictext", undefined, "CINO - enhanced strokes");
title.graphics.font = ScriptUI.newFont("Arial", "Bold", 16);

// Nhóm nút xử lý
var btnGroup = win.add("group");
btnGroup.orientation = "row";
btnGroup.spacing = 10;

// Lưu thông tin thao tác để xử lý sau khi bảng đã đóng
var pendingAction = null;

// Tạo nút xử lý và lưu lại action (thay vì chạy liền)
function createStrokeButton(label, radius) {
    var btn = btnGroup.add("button", undefined, label);
    btn.preferredSize = [60, 40];

    btn.onClick = function () {
        pendingAction = function () {
            if (app.documents.length === 0) {
                alert("Không có ảnh nào đang mở.");
                return;
            }

            var doc = app.activeDocument;
            var originalLayer = doc.activeLayer;

            // Nhân đôi layer
            var duplicatedLayer = originalLayer.duplicate();
            duplicatedLayer.name = "CINO " + label;

            // Blend mode: Soft Light
            duplicatedLayer.blendMode = BlendMode.SOFTLIGHT;

            // High Pass theo radius
            doc.activeLayer = duplicatedLayer;
            duplicatedLayer.applyHighPass(radius);

            // Merge lại thành 1 layer
            duplicatedLayer.merge();
        };

        // Đóng bảng trước
        win.close();
    };
}

// Tạo các nút xử lý
createStrokeButton("2x", 2.0);
createStrokeButton("4x", 4.0);
createStrokeButton("6x", 6.0);
createStrokeButton("8x", 8.0);

// Nút đóng
var closeBtn = win.add("button", undefined, "Close");
closeBtn.onClick = function () {
    win.close();
};

// Khi bảng đóng, nếu có pendingAction thì thực thi
win.onClose = function () {
    if (pendingAction) {
        $.sleep(100); // delay nhẹ cho Photoshop update UI
        pendingAction();
    }
};

win.center();
win.show();
