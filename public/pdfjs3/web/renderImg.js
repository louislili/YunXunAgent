const renderPDF = async (pageNum) => {
  const textLayerDiv3 = document.querySelector('#img-container')
  const pdfDoc = window.pdfDocument
  const page = await pdfDoc.getPage(pageNum)
  const viewport = page.getViewport(pageNum)
  await extractImagesFromPdf(page, viewport, textLayerDiv3) // 测试复制图片
  pdfScroll()
}
const extractImagesFromPdf = async (page, viewport, containerDiv) => {
  try {
    const operatorList = await page.getOperatorList()
    let currentTransform = null

    for (let i = 0; i < operatorList.fnArray.length; i++) {
      const operator = operatorList.fnArray[i]
      const args = operatorList.argsArray[i]

      // 保存变换矩阵
      if (operator === pdfjsLib.OPS.save) {
        // 保存当前状态
      }
      else if (operator === pdfjsLib.OPS.restore) {
        // 恢复之前的状态
      }
      // Handle transform operations
      else if (operator === pdfjsLib.OPS.transform) {
        const [a, b, c, d, e, f] = args
        currentTransform = {
          x: e,
          y: f, // Convert PDF coordinates to page coordinates
          width: Math.sqrt(a * a + b * b),
          height: Math.sqrt(c * c + d * d),
          trans: [a, b, c, d, e, f],
        }
      }
      else if ((operator === pdfjsLib.OPS.paintImageXObject || operator === pdfjsLib.OPS.paintInlineImageXObject || operator === pdfjsLib.OPS.paintImageMaskXObject) && currentTransform) {
        const imgObjId = args[0]
        await processImage(page, imgObjId, viewport, containerDiv, currentTransform)
      }
    }
  }
  catch (error) {
    console.error('Error extracting images from PDF:', error)
    throw error
  }
}
const processImage = async (page, imgObjId, viewport, containerDiv, transform) => {
  try {
    const imageObj = await new Promise((resolve) => {
      page.objs.get(imgObjId, resolve)
    })

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    canvas.width = imageObj.width
    canvas.height = imageObj.height

    // 处理不同类型的图片数据
    if (imageObj.data instanceof Uint8ClampedArray || imageObj.data instanceof Uint8Array) {
      const expectedLength = 4 * imageObj.width * imageObj.height

      if (imageObj.data.length === expectedLength) {
        const imageData = new ImageData(new Uint8ClampedArray(imageObj.data), imageObj.width, imageObj.height)
        ctx.putImageData(imageData, 0, 0)
      }
    }
    else if (imageObj instanceof Image) {
      ctx.drawImage(imageObj, 0, 0)
    }
    else {
      if (imageObj.bitmap) {
        ctx.drawImage(imageObj.bitmap, 0, 0)
      }
    }

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/png')
    })

    const img = document.createElement('img')
    img.src = URL.createObjectURL(blob)
    img.className = imgObjId

    const styles = {
      // width: `${viewport.width}px`,
      margin: '0 auto',
      // position: 'absolute',
      // left: `${transform.x}px`,
      // top: `${transform.y}px`,
      // width: `${transform?.width || viewport.width}px`,
      // height: `${transform?.height || 'auto'}px`,
      width: '100%',
      height: 'auto'
    }

    Object.assign(img.style, styles)

    containerDiv.appendChild(img)
  }
  catch (error) {
    console.error('Error processing PDF image:', error)
    throw error
  }
}
const pdfScroll = () => {
  const tempNum = PDFViewerApplication.appConfig.toolbar.numPages.innerHTML
  const cleanedString = tempNum.replace(/[()]/g, '') // 去掉括号
  const parts = cleanedString.split('/') // 按 / 分割

  if (parts.length > 0) {
    const numberBeforeSlash = parts[0].trim() // 去掉前后空格
    // 有目录页面的情况
    if (numberBeforeSlash) {
      const pageNumberValue = numberBeforeSlash
      updateImageVisibility(pageNumberValue - 1)
    }
    // 无目录页面的情况
    else {
      const pageNumberInput = document.getElementById('pageNumber')
      const pageNumberValue = pageNumberInput.value
      updateImageVisibility(pageNumberValue - 1)
    }
  }
}
const updateImageVisibility = (currentPage) => {
  const imgContainer = document.getElementById('img-container')
  const images = imgContainer.querySelectorAll('img')

  images.forEach((img) => {
    const className = img.className
    const match = className.match(/img_p(\d+)_(\d+)/)
    if (match) {
      const pageNumber = parseInt(match[1], 10)
      if (pageNumber === currentPage) {
        img.style.display = 'block'
        img.style.marginBottom = '10px'
        img.style.border = '2px solid #fff'
        // updateImageWidth(img) // 调用更新宽度的方法
      }
      else {
        img.style.display = 'none'
      }
    }
  })
}
const updateImageWidth = (img) => {
  const computedStyle = window.getComputedStyle(img)
  const currentWidth = parseFloat(computedStyle.width)
  if (currentWidth >= 180) {
    img.style.width = '100%'
    img.style.height = 'auto'
  }
}
const changeImgContainer = () => {
  const imgContDiv = document.getElementById('img-container')
  if (imgContDiv.style.display === 'block') {
    imgContDiv.style.display = 'none'
  }
  else {
    imgContDiv.style.display = 'block'
  }
}
window.renderPDF = renderPDF
window.pdfScroll = pdfScroll
