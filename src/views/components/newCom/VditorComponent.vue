<template>
  <div id="vditor"></div>
</template>
<script setup>
import { commonUpload } from '@/api/knowledge.js'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import Vditor from 'vditor'
import 'vditor/dist/index.css'

const vditorInstance = ref(null)
const props = defineProps({
  editorValue: {
    type: String,
    default: '',
  },
})
const emit = defineEmits(['updateEditorValue'])
const handelSetValue = (value) => {
  if (vditorInstance.value) {
    setTimeout(() => {
      vditorInstance.value.setValue(value ? value : '')
    }, 500)
  }
}
// insertValue-在焦点处插入内容，并默认进行 Markdown 渲染
const handelInsertValue = (value) => {
  if (vditorInstance.value) {
    setTimeout(() => {
      vditorInstance.value.insertValue(value ? value : '')
    }, 500)
  }
}
const getValue = () => {
  if (vditorInstance.value) {
    return vditorInstance.value.getValue()
  }
}
const getHtmlValue = () => {
  if (vditorInstance.value) {
    return vditorInstance.value.getHTML()
  }
}
watch(
  () => props.editorValue,
  (newValue) => {
    // if (newValue && vditorInstance.value && vditorInstance.value.getValue() !== newValue) {
    //   handelSetValue(newValue)
    // }
  },
  { immediate: true }
)

onMounted(() => {
  vditorInstance.value = new Vditor('vditor', {
    height: '100%',
    mode: 'wysiwyg', // 所见即所得（wysiwyg）、即时渲染（ir）、分屏预览（sv）
    placeholder: '请输入...',
    toolbar: [
      'emoji',
      'headings',
      'bold',
      'italic',
      'strike',
      'link',
      '|',
      'list',
      'ordered-list',
      'check',
      'outdent',
      'indent',
      '|',
      'quote',
      'line',
      'code',
      'inline-code',
      'insert-before',
      'insert-after',
      '|',
      'upload',
      'table',
      '|',
      'undo',
      'redo',
      '|',
      'fullscreen',
      'edit-mode',
      {
        name: 'more',
        toolbar: ['export', 'outline', 'preview'],
      },
    ],
    cache: {
      enable: false,
    },
    upload: {
      accept: 'image/*,audio/*,video/*',
      multiple: false,
      filename(name) {
        return name
          .replace(/[^(a-zA-Z0-9\u4e00-\u9fa5\.)]/g, '')
          .replace(/[\?\\/:|<>\*\[\]\(\)\$%\{\}@~]/g, '')
          .replace('/\s/g', '')
      },
      handler(files) {
        function callback(path) {
          const name = files[0] && files[0].name
          let succFileText = ''
          if (vditorInstance.value && vditorInstance.value.vditor.currentMode === 'wysiwyg') {
            if (files[0].type.includes('image')) {
              succFileText += `\n <img alt="${name}" src="${path}">`
            }
            else if (files[0].type.includes('video')) {
              succFileText += `\n <video controls src="${path}"></video>`
            }
            else if (files[0].type.includes('audio')) {
              succFileText += `\n <audio  controls src="${path}"></audio>`
            }
          }
          else {
            succFileText += `\n![${name}](${path})`
          }
          document.execCommand('insertHTML', false, succFileText)
        }
        handleImageUpload(files, callback)
      },
      url(files, callback) {
        handleImageUpload(files, callback)
      },
    },
    after: () => {
      handelSetValue(props.editorValue)
      handleDrop()
      handlePaste()
    },
    input: () => {
      const content = vditorInstance.value.getValue()
      emit('updateEditorValue', content)
    },
  })
})
onUnmounted(() => {
  if (vditorInstance.value) {
    vditorInstance.value.destroy()
  }
})
// 处理图片上传的函数
const handleImageUpload = (files, callback) => {
  vditorInstance.value.insertValue('上传中...')
  // ⚠️ 安全提醒：以下视频URL已移除，请替换为你的实际文件地址
  // callback('https://your-oss-bucket.oss-cn-region.aliyuncs.com/your-folder/sample-video.mp4')
  commonUpload(files[0])
    .then((result) => {
      const imgurl = result.data
      callback(imgurl) // 返回上传成功后的路径

      const content = vditorInstance.value.getValue()
      const updatedContent = content.replace(/上传中.../g, '')
      vditorInstance.value.setValue(updatedContent)
    })
    .catch((error) => {
      const content = vditorInstance.value.getValue()
      const updatedContent = content.replace(/上传中.../g, '')
      vditorInstance.value.setValue(updatedContent)
    })
}
function convertBlobUrlToFile(blobUrl, fileName) {
  return new Promise((resolve, reject) => {
    // 创建一个fetch请求来获取blob对象
    fetch(blobUrl)
      .then((res) => res.blob()) // 将响应体转换为blob对象
      .then((blob) => {
        const file = new File([blob], fileName, { type: 'image/png' })
        resolve(file)
      })
      .catch((error) => {
        // 处理错误
        reject(error)
      })
  })
}
const handleDrop = () => {
  // 监听拖拽事件
  vditorInstance.value.vditor.wysiwyg.element.addEventListener('dragover', function(event) {
    // 阻止默认行为，以允许文件被放置在编辑器中
    event.preventDefault()
  })
  vditorInstance.value.vditor.wysiwyg.element.addEventListener('drop', function(event) {
    // 阻止默认行为，防止文件在页面上打开
    event.preventDefault()

    // 正则表达式匹配 blob URL
    const regex = /!\[\]\(blob:([^)]+)\)/
    // 使用 match 方法查找所有匹配项
    const matches = vditorInstance.value.getValue().match(regex)
    if (matches) {
      // 清空选区，防止粘贴两次
      document.execCommand('delete', false, null)
      convertBlobUrlToFile('blob:' + matches[1], 'drop-img.png').then((file) => {
        handleImageUpload([file], (imgurl) => {
          const succFileText = `\n![image](${imgurl})`
          document.execCommand('insertHTML', false, succFileText)
          const content = vditorInstance.value.getValue()
          emit('updateEditorValue', content)
        })
      })
    }
    else {
      console.log('没有找到匹配项')
    }
  })
}
const handlePaste = () => {
  // 监听粘贴事件
  vditorInstance.value.vditor.wysiwyg.element.addEventListener('paste', function(event) {
    // 阻止默认行为，防止浏览器执行默认的粘贴操作
    event.preventDefault()
    // 处理粘贴事件
    const clipboardData = event.clipboardData
    if (clipboardData) {
      if (clipboardData) {
        const items = clipboardData.items
        if (items && items.length >= 2) {
          // 只执行右键复制图片的图片，截图的图片会直接触发上传
          for (let i = 0; i < items.length; i++) {
            // 处理Blob URL，转为File对象
            if (items[i].type.indexOf('image') !== -1) {
              // 清空选区，防止粘贴两次
              document.execCommand('delete', false, null)
              const file = items[i].getAsFile()
              if (file) {
                handleImageUpload([file], (imgurl) => {
                  const succFileText = `\n![image](${imgurl})`
                  document.execCommand('insertHTML', false, succFileText)
                  const content = vditorInstance.value.getValue()
                  emit('updateEditorValue', content)
                })
              }
            }
          }
        }
      }
    }
  })
}
defineExpose({
  handelSetValue,
  handelInsertValue,
  getHtmlValue,
  getValue,
})
</script>
