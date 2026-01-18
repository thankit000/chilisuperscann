// 1. ระบุ Path ของโมเดล (ตรวจสอบให้แน่ใจว่าโฟลเดอร์ชื่อ My_model มีไฟล์ครบ)
const URL = "./my_model/"; 

let model, webcam, labelContainer;
let currentFacingMode = "user"; // เริ่มต้นที่กล้องหน้า

// รายชื่อคลาสให้ตรงกับในโมเดล (อัปเดตให้ครบ 10 คลาสตามที่คุณต้องการ)
// สำคัญ: ลำดับในนี้ต้องตรงกับลำดับที่คุณ Train ใน Teachable Machine
const classNames = [
    "Cercospora",
    "Leaf Curl",
    "Powdery Mildew",
    "Anthracnose",
    "Nutrition Deficiency",
    "healthy"
    // คุณสามารถเพิ่มคลาสที่เหลือลงใน List นี้ได้เลย
];

// ฟังก์ชันเริ่มระบบ
async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    // โหลดโมเดล (โหลดครั้งเดียว)
    if (!model) {
        try {
            model = await tmImage.load(modelURL, metadataURL);
        } catch (e) {
            console.error("ไม่สามารถโหลดโมเดลได้ ตรวจสอบชื่อโฟลเดอร์ My_model", e);
            return;
        }
    }

    // เรียกฟังก์ชันตั้งค่ากล้อง
    await setupWebcam();

    // แสดงปุ่มสลับกล้องหลังจากเริ่มระบบแล้ว
    const switchBtn = document.getElementById("switch-btn");
    if (switchBtn) switchBtn.style.display = "inline-block";
    
    // ซ่อนปุ่ม Start หลังจากกดใช้งาน
    const startBtn = document.getElementById("start-btn");
    if (startBtn) startBtn.style.display = "none";
}

// ฟังก์ชันตั้งค่าและเปิดกล้อง
async function setupWebcam() {
    // ถ้ามีกล้องเปิดอยู่เดิมให้หยุดก่อนเพื่อสลับโหมด
    if (webcam) {
        await webcam.stop();
    }

    const flip = (currentFacingMode === "user"); // กล้องหน้าให้กลับด้านภาพ
    webcam = new tmImage.Webcam(224, 224, flip);
    
    // ตั้งค่ากล้องตามโหมดที่เลือก (หน้า/หลัง)
    try {
        await webcam.setup({ facingMode: currentFacingMode });
        await webcam.play();
        window.requestAnimationFrame(loop);
    } catch (e) {
        console.error("ไม่สามารถเข้าถึงกล้องได้", e);
    }

    // แสดงกล้องในคอนเทนเนอร์
    const webcamContainer = document.getElementById("webcam-container");
    webcamContainer.innerHTML = "";
    webcamContainer.appendChild(webcam.canvas);

    // เตรียมช่องแสดงผลเปอร์เซ็นต์
    labelContainer = document.getElementById("label-container");
    labelContainer.innerHTML = "";
    for (let i = 0; i < classNames.length; i++) {
        labelContainer.appendChild(document.createElement("div"));
    }
}

// ฟังก์ชันสำหรับปุ่มสลับกล้อง
async function switchCamera() {
    currentFacingMode = (currentFacingMode === "user") ? "environment" : "user";
    await setupWebcam();
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const predictions = await model.predict(webcam.canvas);

    let maxProb = 0;
    let bestMatchClassName = "";

    for (let i = 0; i < classNames.length; i++) {
        const prob = predictions[i]?.probability ?? 0;
        const className = classNames[i];
        
        // แสดงเปอร์เซ็นต์ในหน้าจอหลัก (แยกชื่อและเปอร์เซ็นต์ซ้าย-ขวาตาม CSS)
        if (labelContainer.childNodes[i]) {
            labelContainer.childNodes[i].innerHTML =
                `<span>${className}</span> <span>${(prob * 100).toFixed(2)}%</span>`;
        }

        // เก็บค่าคลาสที่มีความมั่นใจสูงสุด
        if (prob > maxProb) {
            maxProb = prob;
            bestMatchClassName = className;
        }
    }

    // เรียกฟังก์ชันแสดงวิธีรักษาที่อยู่ใน index.html
    if (typeof showTreatment === "function") {
        showTreatment(bestMatchClassName, maxProb);
    }
}