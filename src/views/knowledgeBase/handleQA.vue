<template>
  <div class="main">
    <el-breadcrumb :separator-icon="ArrowRight" class="my-breadcrumb">
      <el-breadcrumb-item :to="{ path: '/knowledgeBase' }">说明书管理</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/knowledgeBase/manageQA' }">QA管理</el-breadcrumb-item>
      <el-breadcrumb-item>{{ pageName }}</el-breadcrumb-item>
    </el-breadcrumb>
    <RightHeader class="top-header" />
    <div class="content">
      <div class="content-left">
        <PdfViewer mode="detail" :pdfSource="officeUrl" :loadingCallback="handlePdfLoading" style="height: 100%" />
      </div>
      <div class="content-right">
        <div class="title">{{ pageName }}</div>
        <div class="text1">问题</div>
        <div class="question-box flex-row-center">
          <div class="search-box">
            <el-input class="search-input" v-model="questionValue" placeholder="请输入问题" />
            <!-- <input type="text" class="input-box" /> -->
          </div>
          <el-button type="primary" @click="handelSearch">全文检索</el-button>
        </div>
        <div class="text1 mt14">答案</div>
        <div class="answer-box">
          <div class="editor-box">
            <!-- <v-md-editor
              left-toolbar="undo redo clear | h bold italic strikethrough quote | ul ol table hr | link image code | save"
              :toolbar="editorToolbar"
              :disabled-menus="[]"
              @upload-image="handleUploadImage"
              v-model="editorValue"
              height="calc(100% - 50px)"
            ></v-md-editor> -->
            <div style="height: calc(100% - 50px)">
              <VditorComponent ref="vditorRef" :editorValue="editorValue" @updateEditorValue="updateEditorValue"></VditorComponent>
            </div>
            <div>
              <el-button v-if="!route.query.dataId" type="primary" :disabled="disabledSave" class="mt20" @click="submitQA('submitAndCreate')">提交并继续创建</el-button>
              <el-button type="primary" :disabled="disabledSave" class="mt20" @click="submitQA('submit')">提交并返回</el-button>
            </div>
          </div>
          <div class="answer-list-box">
            <el-scrollbar style="overflow-x: hidden">
              <div class="answer-list-item" v-for="(item, index) in answerList" :key="index">
                <div>
                  <div class="flex-row mb10">
                    <div class="rank-box mr6">#{{ index + 1 }}<el-divider direction="vertical" />综合排名</div>
                    <div class="yuyi-box">
                      <div class="yuyi-text">{{ searchMode }}：{{ item.score[0]?.value?.toFixed(4) }}</div>
                      <el-progress :percentage="item.score[0]?.value?.toFixed(4) * 100" :show-text="false" :stroke-width="3" />
                    </div>
                  </div>

                  <div class="answer-doc-q mb10">
                    {{ item.q }}
                  </div>
                  <div class="answer-doc mb10 doc" v-html="item.a"></div>
                  <!-- <div class="answer-doc mb10 doc">{{ item.a }}</div> -->
                  <div class="btn-box flex-row-center">
                    <div class="flex-row-center btn-item" @click="copyAnswer(item)">
                      <div class="icon-img icon-img-charu"></div>
                      <el-button link>插入答案</el-button>
                    </div>
                    <div class="flex-row-center btn-item" @click="changeAnswer(item)">
                      <div class="icon-img icon-img-tihuan"></div>
                      <el-button link>替换答案</el-button>
                    </div>
                    <div class="flex-row-center btn-item" @click="copyUrl(item)">
                      <div class="icon-img icon-img-copy"></div>
                      <el-button link>复制链接</el-button>
                    </div>
                  </div>
                </div>
              </div>
            </el-scrollbar>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import { isEmpty } from '@/utils/util'
import { knowledgeObtainFilePreviewUrl, datasetSearchTest } from '@/api/knowledge.js'
import { qaPushData, qaDetail, qaUpdate } from '@/api/knowledge_book.js'
import { ArrowRight } from '@element-plus/icons-vue'
const pageName = ref('新建QA')
import RightHeader from '@/layouts/RightHeader.vue'
const breadcrumb = ref([{ name: '说明书管理', path: '/knowledgeBase' }, { name: 'QA管理', path: '/knowledgeBase/manageQA' }, { name: pageName }])
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
// import office from './office.vue'
import PdfViewer from '@/views/components/pdf/PdfWebViewer.vue'
import VditorComponent from '@/views/components/newCom/VditorComponent.vue'

const collectionQaId = route.query.collectionQaId

const officeUrl = ref('')
const fileType = ref('pdf')
const questionValue = ref('')
const answerList = ref([])
const searchMode = ref(null)
const disabledSave = ref(true) // 禁止保存提交
const editorValue = ref(null)
const vditorRef = ref(null)

const pdfLoading = ref(false)

// 当前qa对象
const currQaData = ref({
  id: '',
  q: '',
  a: '',
})

// 自定义工具栏
const editorToolbar = ref({
  customToolbar1: {
    title: '工具栏菜单',
    icon: 'v-md-icon-tip',
    menus: [
      {
        name: 'menu1',
        text: '菜单1',
        action() {
          console.log('你点击了菜单1')
        },
      },
      {
        name: 'menu2',
        text: '菜单2',
        action() {
          console.log('你点击了菜单2')
        },
      },
    ],
  },
})

watch(
  editorValue,
  (newVal) => {
    if (!newVal || newVal === '' || newVal === '\n') {
      disabledSave.value = true
    }
    else {
      disabledSave.value = false
    }
  },
  { immediate: true }
)
watch(
  route,
  (newVal) => {
    if (newVal.query.dataId) {
      pageName.value = '编辑QA'
    }
    else {
      pageName.value = '新建QA'
    }
  },
  { immediate: true }
)
const handelSearch = () => {
  const data = {
    datasetId: route.query.datasetId,
    text: questionValue.value,
  }
  datasetSearchTest(data).then((res) => {
    if (res.code === 200) {
      switch (res.data.searchMode) {
        case 'embedding':
          searchMode.value = '语义检索'
          break
        case 'fullTextRecall':
          searchMode.value = '全文检索'
          break
        default:
          searchMode.value = '混合检索' // mixedRecall
      }
      answerList.value = res.data.list
    }
  })
}
const copyAnswer = (item) => {
  editorValue.value = editorValue.value + item.a
  vditorRef.value.handelInsertValue(item.a)
}
const changeAnswer = (item) => {
  editorValue.value = item.a
  vditorRef.value.handelSetValue(item.a)
}
const copyUrl = (item) => {
  const textToCopy = item.a
  // navigator clipboard 需要https等安全上下文
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(textToCopy)
    ElMessage.success('文本已复制到剪贴板')
    return
  }
  // 创建text area
  const textArea = document.createElement('textarea')
  textArea.value = textToCopy
  // 使text area不在viewport，同时设置不可见
  textArea.style.position = 'absolute'
  textArea.style.opacity = 0
  textArea.style.left = '-999999px'
  textArea.style.top = '-999999px'
  document.body.appendChild(textArea)
  textArea.focus()
  textArea.select()
  const success = document.execCommand('copy')
  textArea.remove()

  if (success) {
    ElMessage.success('文本已复制到剪贴板')
  }
  else {
    ElMessage.error('复制失败，请手动复制')
  }
  textArea.remove()
}

const handleUploadImage = (event, insertImage, files) => {
  // 拿到 files 之后上传到文件服务器，然后向编辑框中插入对应的内容
  console.log(files)
  insertImage({
    // ⚠️ 安全提醒：以下图片URL已移除，请替换为你的实际图片地址
    // 建议使用环境变量或配置文件来管理文件存储地址
    url: 'https://your-oss-bucket.oss-cn-region.aliyuncs.com/your-folder/default-image.jpg',
    desc: '图片描述',
    // width: 'auto',
    // height: 'auto',
  })
}
const updateEditorValue = (value) => {
  editorValue.value = value
}
const submitQA = (type) => {
  editorValue.value = vditorRef.value.getValue()
  
  if (!questionValue.value) {
    ElMessage.warning('请输入问题')
    return
  }

  // 修改
  if (route.query.dataId) {
    const data = {
      dataId: route.query.dataId,
      q: questionValue.value,
      a: editorValue.value,
      indexes: currQaData.value.indexes,
      collectionQaId: collectionQaId,
    }
    qaUpdate(data).then((res) => {
      if (res.code === 200) {
        questionValue.value = ''
        editorValue.value = ''
        vditorRef.value.handelSetValue('')
        if (type === 'submit') {
          router.push({
            path: '/knowledgeBase/manageQA',
          })
        }
      }
    })
  }
  else {
    // 新增
    const data = {
      collectionId: route.query.collectionQaId,
      data: [
        {
          q: questionValue.value,
          a: editorValue.value,
        },
      ],
    }
    qaPushData(data).then((res) => {
      if (res.code === 200) {
        questionValue.value = ''
        editorValue.value = ''
        vditorRef.value.handelSetValue('')
        if (type === 'submit') {
          router.push({
            path: '/knowledgeBase/manageQA',
          })
        }
        else {
          ElMessage.success('新增成功！')
        }
      }
    })
  }
}

const initPageData = () => {
  pdfLoading.value = true
  // 1 文件地址
  const param = {
    id: route.query.collectionId,
  }
  knowledgeObtainFilePreviewUrl(param).then((res) => {
    setTimeout(() => {
      pdfLoading.value = false
    }, 3000)
    if (res.code === 200) {
      officeUrl.value = res.data.value
    }
  })

  // 2 qa数据
  const qaId = route.query.dataId
  if (!isEmpty(qaId)) {
    qaDetail({
      id: qaId,
      collectionQaId: collectionQaId,
    }).then((resp) => {
      if (resp.code === 200) {
        currQaData.value = resp.data
        questionValue.value = resp.data.q
        editorValue.value = resp.data.a
        vditorRef.value.handelSetValue(editorValue.value)
      }
    })
  }
}
const handlePdfLoading = (item) => {
  console.log('handlePdfLoading', item)
  pdfLoading.value = item
}

onMounted(() => {
  initPageData()
})
</script>

<style scoped lang="scss">
.main {
  width: 100%;
  height: 100%;
  padding: 20px;
  position: relative;
  .my-breadcrumb {
    position: absolute;
    top: 20px;
    z-index: 9999;
    width: 260px;
    height: 40px;
    line-height: 40px;
    padding: 0 16px;
    background: #ffffff;
    box-shadow: 0px 4px 16px 0px rgba(54, 120, 139, 0.13), 0px 2px 4px 0px rgba(202, 225, 232, 0.17);
    border-radius: 8px;
    border: 1px solid rgba(79, 89, 102, 0.12);
  }
  .top-header {
    position: absolute;
    top: 20px;
    right: 30px;
  }
  .content {
    width: 100%;
    height: calc(100% - 50px);
    margin-top: 50px;
    display: flex;
  }
  .content-left {
    width: 584px;
    min-width: 564px;
    height: 100%;
    // border: 1px solid;
    margin-bottom: 30px;
  }
  .content-right {
    margin-left: 13px;
    width: calc(100% - 584px - 13px);
    min-width: 710px;
    height: 100%;
    .title {
      font-family: AlibabaPuHuiTi_2_85_Bold;
      font-size: 18px;
      color: #2c2c36;
      line-height: 25px;
      margin-bottom: 18px;
    }
    .text1 {
      font-family: AlibabaPuHuiTi_2_85_Bold;
      font-size: 13px;
      color: #97a1a5;
      margin-bottom: 8px;
    }
    .question-box {
      .search-box {
        width: 431px;
        height: 40px;
        background: #f6f6f6;
        box-shadow: inset 0px 0px 0px 0px rgba(0, 0, 0, 0.5);
        border-radius: 8px;
        margin-right: 9px;
        border-left: 5px solid #6624bc;
        border-top-left-radius: 5px;
        border-bottom-left-radius: 5px;
        display: flex;
        align-items: center;
        padding: 8px 10px;
        box-sizing: border-box;
        .search-input {
          :deep(.el-input__wrapper) {
            box-shadow: none;
            width: 100%;
            background: #f6f6f6;
          }
          :deep(.el-input__inner) {
            font-family: AlibabaPuHuiTi_2_85_Bold;
            font-size: 16px;
            color: #2c2c36;
          }
        }
        .input-box {
          width: 100%;
          font-family: AlibabaPuHuiTi_2_85_Bold;
          font-size: 16px;
          color: #2c2c36;
          line-height: 22px;
          border: none;
          background: #f6f6f6;
        }
      }
    }
    .answer-box {
      width: 100%;
      height: calc(100% - 150px);
      display: flex;
      .editor-box {
        flex: 1;
        min-width: 431px;
        margin-right: 12px;
      }
      .answer-list-box {
        min-width: 278px;
        width: 278px;
        height: calc(100% - 50px);
        display: flex;
        flex-direction: column;
        overflow-x: hidden;
        .answer-list-item + .answer-list-item {
          margin-top: 8px;
        }
        .answer-list-item {
          width: 100%;
          height: auto;
          background: linear-gradient(180deg, #f7f7f7 0%, #ffffff 100%), #f6f6f6;
          border-radius: 8px;
          border: 1px solid rgba(79, 89, 102, 0.2);
          padding: 12px;
          box-sizing: border-box;
          .rank-box {
            padding: 3px 8px;
            height: 24px;
            background: rgba(16, 120, 152, 0.05);
            border-radius: 8px;
            border: 1px solid rgba(16, 120, 152, 0.36);
            font-size: 12px;
            color: #2c2c36;
            line-height: 17px;
            white-space: nowrap;
          }
          .yuyi-box {
            .yuyi-text {
              font-size: 12px;
              color: #2c2c36;
              margin-bottom: 4px;
            }
          }
          .answer-doc-q {
            width: 252px;
            font-size: 12px;
            color: #2c2c36;
            line-height: 17px;
            text-align: left;
            font-style: normal;
            font-weight: bold;
            @include world-wrap-css();
          }
          .answer-doc {
            width: 252px;
            font-size: 12px;
            color: #5a6b70;
            line-height: 17px;
            text-align: left;
            font-style: normal;
            @include world-wrap-css();
          }
          .doc {
            width: 252px;
            :deep(img) {
              display: none;
            }
            :deep(video) {
              display: none;
            }
            :deep(audio) {
              display: none;
            }
          }
          .btn-box {
            .icon-img {
              width: 14px;
              height: 14px;
            }
            .icon-img-charu {
              background: url('@/assets/images/interact/icon-crda.png') no-repeat;
              background-size: 100% 100%;
            }
            .icon-img-tihuan {
              background: url('@/assets/images/interact/icon-thda.png') no-repeat;
              background-size: 100% 100%;
            }
            .icon-img-copy {
              background: url('@/assets/images/interact/icon-fzlj.png') no-repeat;
              background-size: 100% 100%;
            }
            :hover {
              color: #2c2c36;
              .icon-img-charu {
                background: url('@/assets/images/interact/icon-crda-active.png') no-repeat;
                background-size: 100% 100%;
              }
              .icon-img-tihuan {
                background: url('@/assets/images/interact/icon-thda-active.png') no-repeat;
                background-size: 100% 100%;
              }
              .icon-img-copy {
                background: url('@/assets/images/interact/icon-fzlj-active.png') no-repeat;
                background-size: 100% 100%;
              }
            }
            .el-button {
              font-family: AlibabaPuHuiTi_2_55_Regular;
              font-size: 12px;
              color: #97a1a5;
              line-height: 17px;
              margin-right: 16px;
            }
          }
        }
      }
    }
  }
}
</style>
