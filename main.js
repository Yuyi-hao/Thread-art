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

function getImageData(imageElement){
    const canvas = document.createElement("canvas");
    canvas.width = imageElement.naturalWidth;
    canvas.height = imageElement.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(imageElement, 0, 0);
    imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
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


class Vector2{
    constructor(x, y){
        this.x = x
        this.y = y
    }
}

function drawCircle(ctx, x, y, radius, fill=true, color='red'){
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
}

function drawLine(ctx, p1, p2, lineWidth=1, color='black'){
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = color;
    ctx.stroke();
}

function makeThreadArt(imageData, width, height){
    const grayScaleImg = getGrayScaleImg(imageData, width, height);
    const resultCanvas = document.getElementById("result-canvas");
    const resCtx = resultCanvas.getContext("2d");
    resultCanvas.width = width+50;
    resultCanvas.height = height+50;
    const radius = 150;
    const nailCount = 80;
    const nails = [];
    const angle = (2*Math.PI)/nailCount;
    const nailDIff = 10;
    const center = new Vector2(width/2, height/2);
    for(let i=0; i<nailCount; i++){
        let x = center.x + Math.sin(angle*i)*radius;
        let y = center.y + Math.cos(angle*i)*radius;
        nails.push(new Vector2(x, y));
    }
    
    // draw nails
    for(let i=0; i<nailCount; i++){
        drawCircle(resCtx, nails[i].x, nails[i].y, 2);
    }

    // actual thread art
    const lineIdxs = [];
    const startingIdx = Math.floor(Math.random()*nailCount);
    lineIdxs.push(startingIdx);
    const loopCount = 1200;
    const tempGrayScaleImg = new Uint8ClampedArray(grayScaleImg);
    for(let i=0; i < loopCount; i++){
        let currIdx = lineIdxs[lineIdxs.length-1];
        let nextIdx = fineNextNailIndex(tempGrayScaleImg, nails, currIdx, width, height);
        lineIdxs.push(nextIdx);
        updateImageBrightness(tempGrayScaleImg, nails[currIdx], nails[nextIdx], width, height);
    }

    for(let i=0; i < lineIdxs.length-1; i++){
        drawLine(resCtx, nails[lineIdxs[i]], nails[lineIdxs[i+1]], lineWidth=0.5);
    }

}

function fineNextNailIndex(imageData, nails, currIdx, width, height){
    let highestContrast = -1;
    let nextIdx = -1;
    for(let i=0; i<nails.length; i++){
        let Contrast = getContrast(imageData, nails[currIdx], nails[i], width, height);
        if(Contrast > highestContrast){
            highestContrast = Contrast;
            nextIdx = i;
        }
    }

    if(nextIdx === -1){
        return Math.floor(Math.random()*nails.length);
    }
    return nextIdx;
}

function getContrast(imageData, p1, p2, width, height){
    const steps = 100;
    let totalContrast = 0;
    for(let i=0; i<steps; i++){
        let x = Math.floor(lerp(p1.x, p2.x, i/steps));
        let y = Math.floor(lerp(p1.y, p2.y, i/steps));
        if(x >= 0 && x < width && y >= 0 && y < height ){
            let idx = 4*(y*width+x);
            totalContrast += 255-imageData[idx];
        }
    }
    return totalContrast/steps;
}

function updateImageBrightness(imageData, p1, p2, width, height){
    const steps = 100;
    const bright = 10;
    for(let i=0; i<steps; i++){
        let x = Math.floor(lerp(p1.x, p2.x, i/steps));
        let y = Math.floor(lerp(p1.y, p2.y, i/steps));
        let idx = 4*(y*width+x);
        if(idx >= 0 && idx < imageData.length-3){
            if(imageData[idx] < 255 - bright){
                imageData[idx + 0] = imageData[idx]+bright;
                imageData[idx + 1] = imageData[idx]+bright;
                imageData[idx + 2] = imageData[idx]+bright;
            }
        }
    }

}

function lerp(start, end, amount) {
  return start + (end - start) * amount;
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