const fileDropArea = document.getElementById("file-drop-container");
const resultEle = document.getElementById("result-container");
const fileInput = document.getElementById("input-image");

fileDropArea.addEventListener("dragover", (event) => {
    event.preventDefault(); // required to allow dropping
});

fileDropArea.addEventListener("drop", (event) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    handleFiles(files);
});

fileInput.addEventListener("change", () => {
  handleFiles(fileInput.files);
});

function getImageData(imageFile){
    console.log(imageFile);
    const canvas = document.createElement("canvas");
    canvas.width = imageFile.width;
    canvas.height = imageFile.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(imageFile, 0, 0);
    imageData = ctx.getImageData(0, 0, imageFile.width, imageFile.height);
    return imageData;
}

const handleFiles = (files) => {
    const file = files[0];
    // check extension
    if(file.type.includes("image")){
        // remove file input and image area visible
        fileDropArea.classList.add("hidden");
        resultEle.classList.remove("hidden");

        // preview image
        const imgPreview = document.getElementById("img-preview");
        imgPreview.src = URL.createObjectURL(file);
        
        // get image data
        let imageData;
        imgPreview.onload = () => {
            imageData = getImageData(imgPreview);
            makeThreadArt(imageData.data, imageData.width, imageData.height);
        };
    }else{
        console.error("File is not an image.")
        return;
    }
};

function makeThreadArt(imageData, width, height){
    const grayScaleImg = getGrayScaleImg(imageData, width, height);
    const resultCanvas = document.getElementById("result-canvas");
    resultCanvas.width = width;
    resultCanvas.height = height;
    const resCtx = resultCanvas.getContext("2d");
    resCtx.putImageData(grayScaleImg, 0, 0);
    console.log(grayScaleImg);
}

function getGrayScaleImg(imageData, width, height){
    const grayScaleImg = new Uint8ClampedArray(width*height*4);
    for(let y=0; y < height; y++){
        for(let x=0; x < width; x++){
            const idx = 4*(y*width+x);
            const grayVal = Math.floor(imageData.slice(idx, idx+3).reduce((total, curr) => {return total+curr}, 0)/3);
            grayScaleImg[idx+0] = grayVal;
            grayScaleImg[idx+1] = grayVal;
            grayScaleImg[idx+2] = grayVal;
            grayScaleImg[idx+3] = imageData[idx+3];
        }
    }
    return new ImageData(grayScaleImg, width, height);
}