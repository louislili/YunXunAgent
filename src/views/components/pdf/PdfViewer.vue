<template>
  <div class="pdf-preview">
    <el-scrollbar ref="scrollRef" @scroll="pdfScroll">
      <div class="wrapper" id="pdf-container"></div>
    </el-scrollbar>
  </div>
</template>
<script setup>
// imports
import { watch, ref, reactive, nextTick, onMounted} from 'vue'

import PDFJS from 'pdfjs-dist'
import 'pdfjs-dist/web/pdf_viewer.css'
import { TextLayerBuilder } from 'pdfjs-dist/web/pdf_viewer'

const pdfjsWorker = import('pdfjs-dist/build/pdf.worker.entry')
PDFJS.GlobalWorkerOptions.workerSrc = pdfjsWorker

// props
const props = defineProps({
  pdfSource: {
    type: String,
    default: ''
  },
  loadingCallback: Function,
})

// refs
const loading = ref(true)
const scrollRef = ref(null)

const DEFAULT_PAGESIZE = 5
const state = reactive({
  scale: 1, // 缩放比例
  pageNum: 1, // 当前页面
  pageSize: DEFAULT_PAGESIZE,
  numPages: 0, // 总页数
})

onMounted(() => {
    
})

// vars
let loadingTask
let container = document.querySelector('#pdf-container')
let pdfDoc

// watches
// pdfSource 变化
watch(
  () => props.pdfSource,
  (newValue, oldValue) => {
    // console.log(`pdfSource changed from ${oldValue} to ${newValue}`)
    if (newValue && newValue.length > 0) {
      if (container) {
        container.innerHTML = ''
      }
      loadPdf()
    }
  }
)

// oprations
const loadPdf = () => {
  loading.value = true
  props.loadingCallback(loading.value)

  // console.log('loadingTask',loadingTask)
  const load_url = props.pdfSource

  loadingTask = PDFJS.getDocument({
    url: load_url,
    disableAutoFetch: true,
    disableStream: true,
    disableRange: false
  })
  loadingTask.promise.then(function(pdf) {
    console.log('PDF loaded')

    container = container || document.querySelector('#pdf-container')
    if (load_url !== props.pdfSource) {
      console.log('加载url与当前source不匹配')
      // 不显示
    }
    else {
      pdfDoc = pdf
      // 总页数
      state.numPages = pdfDoc.numPages
      if (pdfDoc.numPages < DEFAULT_PAGESIZE) {
        state.pageSize = pdfDoc.numPages
      }
      else {
        state.pageSize = DEFAULT_PAGESIZE
      }
      state.pageNum = 1
      renderNextPage()
    }
  }).catch(function(error) {
    // Handle errors here
    console.error('load Error: ', error)
    loading.value = false
    props.loadingCallback(loading.value)
  })
}

async function renderPDF(pageNum) {
  console.log('renderPDF==', pageNum)
  const page = await pdfDoc.getPage(pageNum)
  // 设置展示比例
  const scale = state.scale
  const viewport = page.getViewport(scale)

  const pageDiv = document.createElement('div')
  pageDiv.setAttribute('id', 'page-' + (page.pageIndex + 1))
  pageDiv.setAttribute('style', 'position: relative')
  container.appendChild(pageDiv)

  const canvas = document.createElement('canvas')
  pageDiv.appendChild(canvas)
  const context = canvas.getContext('2d')
  canvas.height = viewport.height
  canvas.width = viewport.width
    
  const renderContext = {
    canvasContext: context,
    viewport: viewport
  }
    
  await page.render(renderContext)
  const textContent = await page.getTextContent()
  // 创建文本图层div
  const textLayerDiv = document.createElement('div')
  textLayerDiv.setAttribute('class', 'textLayer')
  textLayerDiv.setAttribute('style', `width: ${viewport.width}px;`)
  // 将文本图层div添加至每页pdf的div中
  pageDiv.appendChild(textLayerDiv)
    
  // 创建新的TextLayerBuilder实例
  const textLayer = new TextLayerBuilder({
    textLayerDiv: textLayerDiv,
    pageIndex: page.pageIndex,
    viewport: viewport
  })
    
  textLayer.setTextContent(textContent)
    
  textLayer.render()
}

const pdfScroll = (event) => {
  if (loading.value === true) {
    // 正在加载
    return
  }

  const wrapRef = scrollRef.value.$refs.wrapRef
  const poor = wrapRef.scrollHeight - wrapRef.clientHeight
  if (wrapRef.scrollTop + 2 > poor) {
    console.log('到底部了')

    if (state.pageNum < state.numPages) {
      // 还有数据要加载
      loading.value = true
      props.loadingCallback(loading.value)
      renderNextPage()
    }
  }
}

const renderNextPage = () => {
  const total = state.numPages

  if (state.pageNum < total) {
    let renderCount = 1
    while (renderCount <= state.pageSize) {
      renderPDF(state.pageNum)
      state.pageNum++
      renderCount++
    }
  }
    
  loading.value = false
  props.loadingCallback(loading.value)
}
</script>
<style lang="scss" scoped>
.pdf-preview {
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
</style>