<template>
  <div class="drag-box" id="dragBox" v-show="totals.length > 0">
    <el-scrollbar>
      <div class="wrapper" id="pdf-container" v-loading="pdfLoading">
        <div v-for="item in totals" :id="`page-${item}`" :key="item" class="pdf-box">
          <canvas :id="'canvas-pdf-' + item" class="canvas-pdf"></canvas>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import PDFJS from 'pdfjs-dist'
const pdfjsWorker = import('pdfjs-dist/build/pdf.worker.entry')
PDFJS.GlobalWorkerOptions.workerSrc = pdfjsWorker

import { TextLayerBuilder } from 'pdfjs-dist/web/pdf_viewer'
import 'pdfjs-dist/web/pdf_viewer.css'

import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  url: {
    type: String,
    default: '',
  },
})

const scale = ref(0.94)
const totals = ref([])
const pdfLoading = ref(false)

watch(
  () => props.url,
  (newVal) => {
    if (newVal) {
      pdfLoading.value = true
      setTimeout(() => {
        renderPdf(scale.value)
        // pdfLoading.value = false
      }, 500)
    }
  },
  { immediate: true }
)
onMounted(() => {
  if (props.url) {
    pdfLoading.value = true
    renderPdf(scale.value)
  }
})
const renderPdf = (scale) => {
  PDFJS.getDocument(props.url)
    .then((pdf) => {
      // 得到PDF的总的页数
      const totalPage = pdf.numPages
      const idName = 'canvas-pdf-'
      // 根据总的页数创建相同数量的canvas
      createCanvas(totalPage, idName)
      for (let i = 1; i <= totalPage; i++) {
        pdf.getPage(i).then((page) => {
          const pageDiv = document.getElementById(`page-${i}`)
          const viewport = page.getViewport(scale)
          const canvas = document.getElementById(idName + i)
          const context = canvas.getContext('2d')
          canvas.height = viewport.height
          canvas.width = viewport.width
          // canvas.height = 841
          // canvas.width = 595
          // canvas.height = 654
          // canvas.width = 551
          const renderContext = {
            canvasContext: context,
            viewport,
          }
          // 如果你只是展示pdf而不需要复制pdf内容功能，则可以这样写render
          // page.render(renderContext) // 如果你需要复制则像下面那样写利用text-layer
          page
            .render(renderContext)
            .then(() => {
              return page.getTextContent()
            })
            .then((textContent) => {
              // 创建文本图层div
              const textLayerDiv = document.createElement('div')
              textLayerDiv.setAttribute('class', 'textLayer')
              // 将文本图层div添加至每页pdf的div中
              pageDiv.appendChild(textLayerDiv)
              // 创建新的TextLayerBuilder实例
              const textLayer = new TextLayerBuilder({
                textLayerDiv: textLayerDiv,
                pageIndex: page.pageIndex,
                viewport: viewport,
              })
              textLayer.setTextContent(textContent)
              textLayer.render()
            })
            .then(() => {
              pdfLoading.value = false
            })
        })
      }
    })
    .catch((error) => {
      console.error('Error loading PDF:', error)
      pdfLoading.value = false
    })
}
const createCanvas = (totalPages) => {
  totals.value = []
  for (let i = 1; i <= totalPages; i++) {
    totals.value.push(i)
  }
}
</script>

<style scoped lang="scss">
.drag-box {
  display: flex;
  align-items: center;
  justify-content: center;
  // padding: 10px;
  // background-color: gray;
  #pdf-container {
    // width: 551px;
    padding: 0; // 移除不必要的 padding
  }
}
.pdf-box {
  position: relative;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
}

.el-scrollbar__wrap {
  overflow-x: hidden;
}
</style>
