// Wait for DOM to load
window.onload = () => {
  const video = document.getElementById('video');
  const canvas = document.getElementById('canvas');
  const context = canvas.getContext('2d');
  const fruitLabel = document.getElementById('fruit-label');
  const backButton = document.getElementById('back-button');
  const shutter = document.getElementById('shutter-sound');
  const captureBtn = document.getElementById('capture-button');

  let model;
  //Load Ripeness Model
  tf.loadLayersModel('model/model.json')
    .then(loadedModel => {
      model = loadedModel;
      console.log("Ripeness model loaded!");
    })
    .catch(err => console.error("Model load error:", err));

  // Load COCO-SSD model
  cocoSsd.load().then(loadedModel => {
    model = loadedModel;
    console.log("COCO-SSD loaded");
  });

  // Access webcam
  navigator.mediaDevices.getUserMedia({
      video: true
    })
    .then(stream => {
      video.srcObject = stream;
    })
    .catch(err => {
      alert("Camera access denied or unavailable.");
      console.error(err);
    });

  // Capture image and detect fruit
  function captureImage() {
    shutter.play();

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.save();
    context.translate(canvas.width, 0); // Move origin to the right edge
    context.scale(-1, 1); // Flip horizontally
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    context.restore();

    video.style.display = "none";
    canvas.style.display = "block";

    const imageTensor = tf.browser.fromPixels(canvas);
    model.detect(imageTensor).then(predictions => {
      const fruit = predictions.find(p => p.class === 'banana' || p.class === 'apple' || p.class === 'orange');

      if (fruit) {
        const [x, y, width, height] = fruit.bbox;
        context.strokeStyle = "#2e7d32";
        context.lineWidth = 4;
        context.strokeRect(x, y, width, height);
        fruitLabel.value = fruit.class;
      } else {
        fruitLabel.value = "No fruit detected";
      }
    });

    // Switch button to "Click Again"
    captureBtn.textContent = "Click Again";
    captureBtn.onclick = resetScan;
  }

  // Reset to live camera
  function resetScan() {
    canvas.style.display = "none";
    video.style.display = "block";
    fruitLabel.value = "";
    captureBtn.textContent = "Capture";
    captureBtn.onclick = captureImage;
  }

  // Back button
  backButton.addEventListener('click', () => {
    window.location.href = 'index.html';
  });

  // Initial button setup
  captureBtn.onclick = captureImage;
};