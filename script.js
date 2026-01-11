const topbarInput = document.getElementById('topbar');
const imageInput = document.getElementById('image');
const imageFileInput = document.getElementById('imageFile');
const imageHeightInput = document.getElementById('imageHeight');
const dropzone = document.getElementById('dropzone');
const bodyInput = document.getElementById('body');
const cardTopbar = document.getElementById('cardTopbar');
const cardImage = document.getElementById('cardImage');
const cardBody = document.getElementById('cardBody');
const exportBtn = document.getElementById('exportBtn');

let currentImageDataUrl = null;

function updatePreview() {
    cardTopbar.innerHTML = topbarInput.value;
    cardBody.innerHTML = bodyInput.value;
    
    const imageUrl = currentImageDataUrl || imageInput.value.trim();
    const imageHeight = imageHeightInput.value;
    
    if (imageUrl) {
        const heightStyle = imageHeight ? `height: ${imageHeight}px; object-fit: cover;` : '';
        cardImage.innerHTML = `<img src="${imageUrl}" alt="Card image" style="${heightStyle}" />`;
    } else {
        cardImage.innerHTML = '';
    }
}

function handleImageFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        currentImageDataUrl = e.target.result;
        imageInput.value = '';
        updatePreview();
    };
    reader.readAsDataURL(file);
}

dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
});

dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
});

dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    handleImageFile(file);
});

imageFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    handleImageFile(file);
});

imageInput.addEventListener('input', () => {
    currentImageDataUrl = null;
    updatePreview();
});

topbarInput.addEventListener('input', updatePreview);
bodyInput.addEventListener('input', updatePreview);
imageHeightInput.addEventListener('input', updatePreview);

async function exportAsSvg() {
    const card = document.getElementById('card');
    const rect = card.getBoundingClientRect();
    const cardWidth = rect.width;
    const cardHeight = rect.height;
    const svgWidth = cardWidth + 4;
    const svgHeight = cardHeight + 4;
    
    const cardClone = card.cloneNode(true);
    
    const img = cardClone.querySelector('img');
    let imgHtml = '';
    if (img && img.src) {
        try {
            const dataUrl = await imageToDataUrl(img.src);
            const style = img.getAttribute('style') || '';
            imgHtml = `<img src="${dataUrl}" alt="Card image" style="${style}" />`;
        } catch (e) {
            console.warn('Could not embed image:', e);
        }
    }
    
    const cardImageDiv = cardClone.querySelector('.card-image');
    if (cardImageDiv) {
        cardImageDiv.innerHTML = imgHtml;
    }
    
    const styles = `
        <style>
            .card {
                width: ${cardWidth}px;
                height: ${cardHeight}px;
                background: #fff;
                color: #000;
                display: flex;
                flex-direction: column;
                font-family: system-ui, -apple-system, sans-serif;
                border-radius: 12px;
                border: 2px solid #000;
                box-sizing: border-box;
            }
            .card-topbar {
                padding: 12px 16px;
                font-weight: bold;
                border-bottom: 1px solid #000;
                min-height: 40px;
            }
            .card-image {
                width: 100%;
                background: #fff;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
                border-bottom: 1px solid #000;
                flex-shrink: 0;
            }
            .card-image img {
                width: 100%;
                height: auto;
                display: block;
            }
            .card-body {
                padding: 16px;
                line-height: 1.5;
                flex: 1;
                overflow: auto;
            }
        </style>
    `;
    
    const serializer = new XMLSerializer();
    const cardHtml = serializer.serializeToString(cardClone);
    
    const svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}">
            <foreignObject x="2" y="2" width="${cardWidth}" height="${cardHeight}">
                <div xmlns="http://www.w3.org/1999/xhtml">
                    ${styles}
                    ${cardHtml}
                </div>
            </foreignObject>
        </svg>
    `;
    
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'card.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function imageToDataUrl(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = reject;
        img.src = src;
    });
}

exportBtn.addEventListener('click', exportAsSvg);
