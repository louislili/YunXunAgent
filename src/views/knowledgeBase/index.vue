<template>
  <div class="knowledge-main">
    <RightHeader class="flex-row-center" style="height: 71px;text-fill-color:#8c509a;" pageName="云训AI">
    </RightHeader>

    <!-- 当列表为空时只显示上传引导 -->
    <div v-if="leftList.length === 0" class="empty-guide" style="height: calc(100vh - 71px); display: flex; justify-content: center; align-items: center; flex-direction: column;">
      <UploadFile 
        style="width: 200px;"
        btnName="点击上传文件" 
        acceptFileType=".pdf" 
        :uploadUrl="uploadFileUrl" 
        :uploadData="uploadData" 
        @uploadSuccess="uploadSuccess"
      />
      <div style="text-align: center; color: #666; margin-top: 16px; font-size: 14px;">
        支持上传产品说明书及其他产品资料<br/>上传后AI将自动学习文档内容<br/>为您提供智能问答服务,提升客户服务效率
      </div>
    </div>

    <!-- 有数据时显示完整界面 -->
    <div v-else class="knowledge-content">
      <div class="left-box">
        <div class="left-box1 flex-row-center">
          <div :class="{ 'left-box1-card': true, 'left-box1-card-active': activeId === item.id }" v-for="(item, index) in topList" :key="index" @click="changeActiveId(item)">
            <div>已训练AI</div>
            <div>{{ item.count }}</div>
          </div>
          <!-- <div class="left-box1-card-add ml8">
            <div>+敬请期待...</div>
          </div> -->
        </div>
        <div class="left-box-content flex-row" v-if="itemType === 1 || itemType === 2">
          <div class="left-box2">
            <UploadFile class="mb12" btnName="上传说明书" acceptFileType=".pdf" :uploadUrl="uploadFileUrl" :uploadData="uploadData" @uploadSuccess="uploadSuccess"></UploadFile>
            <el-scrollbar class="left-list">
              <div :class="{ 'left-list-box': true, 'left-list-box-active': item.id === activeItemId }" v-for="(item, index) in leftList" :key="index" @click="handleLeftListItem(item)">
                <div class="left-list-box-title">{{ item.name }}</div>
                <div class="left-list-box-btn flex-row-center">
                  <div class="mr16" @click.stop="handleQA(item)">
                    <img src="@/assets/images/interact/icon-qa.png" alt="" />
                    <span>QA管理</span>
                  </div>
                  <div class="mr16" @click.stop="handleEdit(item)">
                    <img src="@/assets/images/interact/icon-qa-edit.png" alt="" />
                    <span>修改</span>
                  </div>
                  <div class="mr16" @click.stop="handleDelete1(item)">
                    <img src="@/assets/images/interact/icon-qa-delete.png" alt="" />
                    <span>删除</span>
                  </div>
                </div>
              </div>
            </el-scrollbar>

            <noPermissionTips>
              <pagination
                class="my-pagination"
                v-show="total > 0"
                layout="prev, pager, next"
                size="small"
                :background="false"
                :total="total"
                v-model:page="pageNum"
                v-model:limit="pageSize"
                @pagination="handlePagination"
              />
            </noPermissionTips>
          </div>
          <div class="left-box3">
            <div class="left-box3-title">
              {{ contentName }}
              <el-button type="primary" style="float: right; margin-left: 10px;" @click="deployVisible = true">
                部署
              </el-button>
              <el-button type="primary" style="float: right;" @click="$router.push('/ai_setting')">
                AI设置
              </el-button>
            </div>
         
            <el-dialog
              id="deploy-dialog"
              v-model="deployVisible"
              title="请使用微信扫码体验"
              width="500"
              center
            >
              <div style="text-align: center;"><img :src="WxacodeImageSrc" width="250" height="250"/></div>
              
              <template #footer>
                <div class="dialog-footer">
                  <el-button @click="handleDownWxacode" type="primary" size="large" plain>
                    下载物料
                  </el-button>
                </div>
              </template>
            </el-dialog>
            <div class="left-box3-content">
              <PdfViewer :pdfSource="officeUrl" :loadingCallback="handlePdfLoading" style="height: 100%" />
            </div>
          </div>
        </div>
        <div class="left-box-content flex-row" v-else>
          <div class="left-box2">
            <el-scrollbar class="left-list">
              <div :class="{ 'left-list-box': true, 'left-list-box-active': item._id === activeItemId }" v-for="(item, index) in leftList" :key="index" @click="handleLeftListItemPicVideo(item)">
                <div class="left-list-box-title">{{ item.q }}</div>
                <div class="left-list-box-btn flex-row-center">
                  <div class="mr16" @click.stop="handleEdit(item)">
                    <img src="@/assets/images/interact/icon-qa-edit.png" alt="" />
                    <span>修改</span>
                  </div>
                  <div class="mr16" @click.stop="handleDelete2(item)">
                    <img src="@/assets/images/interact/icon-qa-delete.png" alt="" />
                    <span>删除</span>
                  </div>
                </div>
              </div>
            </el-scrollbar>
            <pagination
              class="my-pagination"
              v-show="total > 0"
              layout="prev, pager, next"
              size="small"
              :background="false"
              :total="total"
              v-model:page="pageNum"
              v-model:limit="pageSize"
              @pagination="handlePagination"
            />
          </div>
          <div class="left-box3">
            <div class="left-box3-content">
              <el-scrollbar>
                <el-card>
                  <template #header>
                    <div class="card-header">
                      {{ contentPicVideo?.q }}
                    </div>
                  </template>
                  <v-md-preview class="md-preview-css" :text="contentPicVideo?.a"></v-md-preview>
                </el-card>
              </el-scrollbar>
            </div>
          </div>
        </div>
      </div>
      <div class="right-box">
        <div>
          <div class="title">实时效果测试</div>
          <div class="title-tips1 flex-row-center">
            <img src="@/assets/images/home/icon-ai.png" alt="" />
            <div>你好，我是AI说明书助手小Yi</div>
          </div>
          <div class="title-tips2">你可以尝试向我提问</div>
        </div>
        <div class="ai-chat-content">
          <BookChat v-if="itemType === 1 || itemType === 2" ref="bookChat" :bookId="bookId" :activeId="activeId" :questioListTips="questioListTips" />
          <AiChat v-else ref="aiChat" :activeId="activeId" :questioListTips="questioListTips" />
        </div>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" title="修改名称" width="482" class="add-account">
      <el-form :model="form" @submit.prevent="submitForm" :rules="rules" ref="formRef">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { DownLoad } from '@/utils/util'
import { useKnowledgeStore } from '@/store/knowledge'
import noPermissionTips from '@/views/components/newCom/noPermissionTips.vue'
import { GenerateWxacode,knowledgeObtainFilePreviewUrl, knowledgeList, knowledgeListDatasetByItem, knowledgeDatasetUpdate, knowledgeDelete, qaDelete, listCollectionQa, qaDetail, qaUpdate } from '@/api/knowledge.js'
import { ElMessage, ElMessageBox } from 'element-plus'
import PdfViewer from '@/views/components/pdf/PdfWebViewer.vue'
import RightHeader from '@/layouts/RightHeader.vue'
import AiChat from '@/views/home/components/AiChat.vue'
import BookChat from '@/views/home/components/BookChat.vue'
import UploadFile from '@/views/components/newCom/UploadFile.vue'

import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

/**
 * 车书chatType,查询右侧tips提示问题的时候需要
 */
const CHAT_TYPE_BOOK = 2

const router = useRouter()

const topList = ref([{}, {}, {}, {}])
const itemType = ref(null) // 栏目类型：1.车书、2 研究报告 3.图文、视频
const activeId = ref(null) // 当前栏目id
const activeDataId = ref(null) // 当前栏目dataId
const contentName = ref('') // 车书、研究报告当前中间名称
const contentPicVideo = ref(null) // 图文、视频当前中间内容

const activeItemId = ref(null) // 当前选中左侧item的id
const activeCollectionQaId = ref(null) // 初始化当前选中左侧item的collectionQaId

const questioListTips = ref([])
const leftList = ref([])
const pageSize = ref(7)
const pageNum = ref(1)
const total = ref(0)

const aiChat = ref(null)
const bookChat = ref(null)
const bookId = ref(null) // 当前选中左侧item的bookId

// ⚠️ 安全提醒：以下JWT令牌已移除，请替换为你的实际文件访问令牌
// 原始格式：http://your-server/api/common/file/read?token=YOUR_JWT_TOKEN
// 注意：不要在代码中硬编码敏感令牌，应该通过环境变量或安全的方式获取
const officeUrl = ref(null)
const WxacodeImageSrc = ref(null)
const deployVisible = ref(false)
const fileType = ref('pdf')
const pdfLoading = ref(false)

/**
 * 下载物料
 */
const handleDownWxacode = () => {
  let _attachmentName = contentName.value
  if(_attachmentName.indexOf('.') != -1){
    _attachmentName = _attachmentName.split('.')[0]
  }
  console.log()
  _attachmentName = _attachmentName + ".jpg"
  DownLoad({
    attachmentUrl: WxacodeImageSrc.value,
    attachmentName: _attachmentName
  })
}

const uploadFileUrl = ref('/knowledge/dataset/uploadManual')
const uploadData = ref({
  itemId: activeId.value,
  parentId: activeDataId.value,
})

const uploadSuccess = () => {
  resetKnowledgeListItem()
  pageNum.value = 1
  getKnowledgeListItem()
}

const resetKnowledgeListItem = () => {
  useKnowledgeStore().setActiveknowledgeListItem(null) // 清空数据
}
const handleQA = (item) => {
  useKnowledgeStore().setActiveknowledgeListItem(item)

  router.push({
    path: '/knowledgeBase/manageQA',
    query: {
      id: item.id,
    },
  })
}

const dialogVisible = ref(false)
const formRef = ref(null)
const form = ref({
  id: '',
  name: '',
})
const rules = ref({
  name: [
    {
      required: true,
      message: '请输入名称',
      trigger: 'change',
    },
  ],
})
const handleEdit = (item) => {
  dialogVisible.value = true
  const { id, name, q, _id } = item
  form.value = {
    id: id || _id,
    name: name || q,
  }
}
function submitForm() {
  if (formRef.value) {
    // 触发表单验证
    formRef.value.validate((valid) => {
      if (valid) {
        // 汽车手册、报告
        if (itemType.value === 1 || itemType.value === 2) {
          knowledgeDatasetUpdate(form.value).then((res) => {
            if (res.code === 200) {
              ElMessage.success('操作成功')
              dialogVisible.value = false
              formRef.value.resetFields()
              getKnowledgeListItem()
            }
          })
        }
        // 图文、视频
        else {
          qaDetail({ id: form.value.id }).then((res) => {
            if (res.code === 200) {
              const data = {
                dataId: res.data.id,
                q: form.value.name,
                a: res.data.a,
                indexes: res.data.indexes,
              }
              qaUpdate(data).then((res) => {
                if (res.code === 200) {
                  ElMessage.success('操作成功')
                  dialogVisible.value = false
                  formRef.value.resetFields()
                  getCollectionQa()
                }
              })
            }
          })
        }
      }
    })
  }
}
const handleDelete1 = (item) => {
  ElMessageBox.confirm('您确定删除吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    knowledgeDelete({ id: item.id }).then((res) => {
      if (res.code === 200) {
        resetKnowledgeListItem()
        ElMessage.success('删除成功')
        getKnowledgeListItem()
      }
    })
  })
}
const handleDelete2 = (item) => {
  ElMessageBox.confirm('您确定删除吗?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    qaDelete({ id: item._id }).then((res) => {
      if (res.code === 200) {
        ElMessage.success('删除成功')
        getCollectionQa()
      }
    })
  })
}
// 知识管理栏目查询
const getKnowledgeList = () => {
  const data = {
    keyword: '',
  }
  knowledgeList(data).then((res) => {
    if (res.code === 200) {
      topList.value = res.rows
      const temp = useKnowledgeStore().activeknowledgeList
      if (temp !== null) {
        const obj = temp
        itemType.value = obj.itemType
        activeId.value = obj.id
        activeDataId.value = obj.dataId
      }
      else {
        itemType.value = res.rows[0].itemType
        activeId.value = res.rows[0].id
        activeDataId.value = res.rows[0].dataId
        useKnowledgeStore().setActiveknowledgeList(res.rows[0])
      }
      uploadData.value.itemId = activeId.value
      uploadData.value.parentId = activeDataId.value
      getKnowledgeListItem()
    }
  })
}
// 根据栏目id查询知识库列表
const getKnowledgeListItem = (val) => {
  const data = {
    itemId: activeId.value,
    parentId: activeDataId.value,
  }
  const query = {
    pageSize: pageSize.value,
    pageNum: pageNum.value,
  }
  useKnowledgeStore().setPageNum(pageNum.value)
  knowledgeListDatasetByItem(query, data).then((res) => {
    if (res.code === 200) {
      leftList.value = res.rows
      total.value = res.total
      if (res.rows.length > 0) {
        const temp = useKnowledgeStore().activeknowledgeListItem
        if (temp !== null) {
          handleLeftListItem(temp) // 返回知识管理页面时，获取pdf内容
        }
        else {
          useKnowledgeStore().setActiveknowledgeListItem(res.rows[0])
          handleLeftListItem(res.rows[0]) // 获取pdf内容
        }
      }
    }
  })
}
// 查询图文、视频列表
const getCollectionQa = () => {
  const data = {
    collectionId: activeDataId.value,
    pageSize: pageSize.value,
    pageNum: pageNum.value,
  }
  listCollectionQa(data).then((res) => {
    if (res.code === 200) {
      leftList.value = res.rows
      total.value = res.total
      questioListTips.value = leftList.value.slice(0, 3)

      if (res.rows.length > 0) {
        activeItemId.value = res.rows[0]._id
        contentPicVideo.value = res.rows[0]
      }
    }
  })
}
const handlePagination = () => {
  resetKnowledgeListItem()
  if (itemType.value === 1 || itemType.value === 2) {
    getKnowledgeListItem()
  }
  else {
    getCollectionQa()
  }
}
const changeActiveId = (item) => {
  useKnowledgeStore().setActiveknowledgeList(item)
  useKnowledgeStore().setActiveknowledgeListItem(null)

  itemType.value = item.itemType
  activeId.value = item.id
  activeDataId.value = item.dataId
  uploadData.value.itemId = activeId.value
  uploadData.value.parentId = activeDataId.value
  pageNum.value = 1
  if (item.itemType === 1 || itemType.value === 2) {
    getKnowledgeListItem()
  }
  else {
    getCollectionQa()
  }
}
// 汽车手册、研究报告点击左侧列表事件
const handleLeftListItem = (item) => {
  // localStorage.setItem('activeknowledgeListItem', JSON.stringify(item))

  pdfLoading.value = true
  contentName.value = item.name
  activeItemId.value = item.id
  activeCollectionQaId.value = item.collectionQaId
  bookId.value = item.datasetId
  officeUrl.value = ''
  getTipsQuestion() // 提示问题
  const data = {
    id: item.collectionFileid,
  }
  knowledgeObtainFilePreviewUrl(data).then((res) => {
    if (res.code === 200 && res.data?.value) {
      officeUrl.value = res.data.value
    }
  })

  WxacodeImageSrc.value = null
  GenerateWxacode(bookId.value).then(res => {
    console.log('GenerateWxacode res',res)
    if (res.code === 200 && res.data) {
      WxacodeImageSrc.value = res.data
    }
  })
}
// 图文、视频点击左侧列表事件
const handleLeftListItemPicVideo = (item) => {
  activeItemId.value = item._id
  contentName.value = item.q
  contentPicVideo.value = item
}
// 点击提示问题-获取对话
// const handleQuestion = (question) => {
//   if (itemType.value === 1) {
//     bookChat.value.getAgent(question)
//   }
//   else {
//     aiChat.value.getAgent(question)
//   }
// }
// 获取提示问题-1.汽车手册、研究报告（QA管理的2条）；2图文、视频，左侧列表2条
const getTipsQuestion = () => {
  if (itemType.value === 1 || itemType.value === 2) {
    const data = {
      chatType: CHAT_TYPE_BOOK,
      collectionId: activeCollectionQaId.value,
      pageNum: 1,
      pageSize: 3,
    }
    listCollectionQa(data).then((res) => {
      if (res.code === 200) {
        questioListTips.value = res.rows
      }
    })
  }
}

onMounted(() => {
  if (useKnowledgeStore().pageNum) {
    pageNum.value = useKnowledgeStore().pageNum
  }
  getKnowledgeList()
})

const handlePdfLoading = (item) => {
  pdfLoading.value = item
}
</script>
<style scoped lang="scss">
.knowledge-main {
  width: 100%;
  height: 100%;
  position: relative;
  padding: 0 30px 25px 30px;
  box-sizing: border-box;
  .header-left-tipsbox {
    height: 24px;
    padding: 2px 8px;
    border-radius: 8px;
    border: 1px solid rgba(79, 89, 102, 0.12);
    font-family: AlibabaPuHuiTi_2_55_Regular;
    font-size: 13px;
    color: #5a6b70;
    margin-left: 8px;
    box-sizing: border-box;
  }
  .knowledge-content {
    width: 100%;
    overflow-x: scroll;
    height: calc(100% - 71px);
    display: flex;
    .left-box {
      flex: 1;
      border: 1px solid rgba(79, 89, 102, 0.12);
      margin-right: 11px;
      display: flex;
      flex-direction: column;
      .left-box1 {
        width: 100%;
        height: 92px;
        padding: 0 16px;
        border-bottom: 1px solid rgba(79, 89, 102, 0.12);
        .left-box1-card + .left-box1-card {
          margin-left: 8px;
        }
        .left-box1-card-active {
          width: 156px;
          height: 68px;
          border-radius: 12px;
          background: url('@/assets/images/cardimg/knowledge-border.jpg') no-repeat !important;
          background-size: 100% 100% !important;
          div:nth-child(2) {
            font-weight: bold;
            background: linear-gradient(136deg, #6624bc 0%, #6b30d6 100%), #6624bc;
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            text-fill-color: transparent;
            display: inline-block;
          }
        }
        .left-box1-card {
          width: 156px;
          height: 68px;
          background: linear-gradient(136deg, #e8f1f6 0%, #f0ebfb 100%), #f6f6f6;
          background-size: 100% 100%;
          border: 2px solid transparent;
          border-radius: 12px;
          padding: 10px 0 10px 16px;
          box-sizing: border-box;
          cursor: pointer;
          transition: all 0.3s ease;

          &:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(102, 36, 188, 0.1);
          }

          div:nth-child(1) {
            font-size: 13px;
            color: #2c2c36;
            line-height: 18px;
          }
          div:nth-child(2) {
            font-size: 20px;
            color: #2c2c36;
            line-height: 35px;
            font-weight: bold;
          }
        }
      }
      .left-box-content {
        flex: 1;
        overflow-y: hidden;

        .left-box2 {
          padding: 16px;
          box-sizing: border-box;
          width: 277px;
          min-width: 277px;
          border-right: 1px solid rgba(79, 89, 102, 0.12);
          display: flex;
          flex-direction: column;
          overflow-y: scroll;

          .left-list {
            flex: 1;
            margin-bottom: 10px;
            overflow-y: auto;
            overflow-x: hidden;
            
            .left-list-box + .left-list-box {
              margin-top: 12px;
            }
            .left-list-box-active {
              border: 2px solid #6624bc;
              background: rgba(102, 36, 188, 0.05) !important;
            }
            .left-list-box {
              width: 100%;
              height: 79px;
              background: #f6f6f6;
              border-radius: 12px;
              padding: 16px;
              box-sizing: border-box;
              cursor: pointer;
              transition: all 0.3s ease;
              
              &:hover {
                background: #e9e9e9;
                transform: translateY(-2px);
              }
              
              .left-list-box-title {
                font-family: AlibabaPuHuiTi_2_85_Bold;
                font-size: 15px;
                color: #2c2c36;
                line-height: 21px;
                @include ellipsis-oneline;
              }
              .left-list-box-btn {
                font-family: AlibabaPuHuiTi_2_55_Regular;
                font-size: 13px;
                color: #88888e;
                line-height: 18px;
                margin-top: 8px;
                img {
                  width: 14px;
                  height: 14px;
                  margin-right: 4px;
                }
              }
            }
          }
        }
        .left-box3 {
          width: 100%;
          height: 100%;
          padding: 16px 16px 56px 16px;
          .left-box3-title {
            font-family: AlibabaPuHuiTi_2_85_Bold;
            font-size: 18px;
            color: #2c2c36;
            line-height: 25px;
            margin-bottom: 26px;
          }
          .left-box3-content {
            height: calc(100% - 26px);
            .card-header {
              font-size: 16px;
            }
          }
        }
      }
    }
    .right-box {
      min-width: 341px;
      width: 600px;
      border: 1px solid rgba(79, 89, 102, 0.12);
      padding: 24px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      border-radius: 16px;
      background: #fff;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);

      .title {
        font-family: AlibabaPuHuiTi_2_85_Bold;
        font-size: 20px;
        color: #2c2c36;
        line-height: 28px;
        margin-bottom: 20px;
      }

      .title-tips1 {
        margin-bottom: 12px;
        background: rgba(102, 36, 188, 0.05);
        padding: 12px 16px;
        border-radius: 12px;
        display: flex;
        align-items: center;

        img {
          width: 32px;
          height: 26px;
          margin-right: 12px;
        }

        div {
          font-family: AlibabaPuHuiTi_2_85_Bold;
          font-size: 18px;
          color: #6624bc;
          line-height: 25px;
          font-weight: bold;
          white-space: nowrap;
        }
      }

      .title-tips2 {
        font-size: 15px;
        color: #666;
        line-height: 22px;
        margin-bottom: 20px;
        padding: 0 16px;
      }

      .ai-chat-content {
        flex: 1;
        overflow-y: scroll;
        background: #f8f9fa;
        border-radius: 12px;
        padding: 16px;
      }

      .chat-content-right {
        overflow-x: scroll;
        overflow-y: hidden;
        position: relative;
        display: flex;
        flex-direction: column;
        height: calc(100% - 370px);

        .chat-content-right-box {
          margin: 0 auto;
          width: 100%;
          flex: 1 1 0%;
          overflow-y: scroll;

          .chat-content-right-title {
            display: flex;
            align-items: center;
            color: #2c2c36;
            font-size: 21px;
            font-weight: bold;
            letter-spacing: 1px;
            margin-bottom: 16px;

            img {
              width: 27px;
              height: 22px;
              margin-right: 11px;
            }

            .text1 {
              color: #6624bc;
            }

            .text2 {
              background: linear-gradient(136deg, #6624bc 0%, #6b30d6 51%, #ff4827 100%);
              -webkit-background-clip: text;
              background-clip: text;
              -webkit-text-fill-color: transparent;
              text-fill-color: transparent;
              display: inline-block;
            }
          }

          .text3 {
            font-size: 15px;
            color: #666;
            line-height: 22px;
          }
        }

        .search-input {
          width: 100%;
          margin: 24px auto 0;
        }
      }
    }
  }
}

.wxacode-image {
  width: 100%;
  text-align: center;
  margin: 0 auto;
}
</style>
