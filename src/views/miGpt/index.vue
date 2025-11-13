<template>
  <div class="miGpt">
    <!--div class="migpt-header">
       <div class="page-back">
        <el-icon><ArrowLeft /></el-icon>返回
      </div> 
      <div>
        <div>MI GPT</div>
        <div class="introduce">
          支持选择模版继续生成新的内容，支持导入新模版
        </div>
      </div>
    </div>-->
    <div class="migpt-content">
      <div class="migpt-content-left">
        <div class="migpt-content-left-tit">历史对话</div>
        <!-- <el-input class="migpt-search-input" placeholder="输入历史对话关键词" :suffix-icon="Search"></el-input> -->

        <chatHistory
          :dialogueList="dialogueList"
          :chatListId2="tomigpt_chat"
          :getHistory="getHistory"
          :hasMore="hasMore"
        />
      </div>
      <div class="migpt-content-right">
        <div class="migpt-content-right-box">
          <div class="migpt-content-right-tit">MI GPT</div>
          <div class="migpt-dialogue">
            <el-input
              class="dialogue-input"
              placeholder="点击输入你的问题"
              type="textarea"
              resize="none"
              max
              v-model="searchValue"
              @keydown="handleKeydown"
              ref="inputRef"
            ></el-input>
            <div class="send-btn" @click="send"></div>
          </div>
          <div class="search-tips">
            <span>试试输入：</span>
            <span
              class="tips"
              v-for="(item, index) in randomTips"
              :key="index"
              @click="toChat(item.question)"
              >{{ item.question }}</span
            >
          </div>

          <!-- <div class="content-title">企业知识助手</div>
          <div class="enterprise-knowledge">
            <div class="enterprise-knowledge-item">
              <img src="/images/home/app.png" alt="" />
              <div>应用名称</div>
            </div>
            <div class="enterprise-knowledge-item create" @click="goPage">
              <img src="/images/home/create.png" alt="" />
              <div>创建应用</div>
            </div>
          </div> -->
          <ReportTemplate />
          <ReportForm />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, nextTick } from 'vue'
import chatHistory from '../components/chatHistory.vue'

import { useRouter } from 'vue-router'
const router = useRouter()
import { Search, ArrowLeft } from '@element-plus/icons-vue'
import ReportTemplate from '../components/reportTemplate.vue'
import ReportForm from '../components/reportForm.vue'
import request from '@/utils/request'
import { tipsList } from '@/utils/aiTips'
const propertyName = ref()
const dialogueList = ref([])

const pageNum = ref(1)
const pageSize = ref(15)
const hasMore = ref(true)
const tips = ref(tipsList)
const randomTips = computed(() => {
  // 创建数组的深拷贝
  const tipsCopy = tips.value.map(item => ({ ...item }))
  // 打乱数组顺序
  for (let i = tipsCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tipsCopy[i], tipsCopy[j]] = [tipsCopy[j], tipsCopy[i]] // 交换元素
  }
  // 返回随机的3条数据
  return tipsCopy.slice(0, 3)
})
const inputRef = ref(null)

const searchValue = ref('')
function handleKeydown(event) {
  if (event.keyCode === 13) {
    // 回车键的键盘码是13
    send()
  }
}
const send = () => {
  if (searchValue.value) {
    toChat(searchValue.value)
  }
}
const toChat = (msg) => {
  router.push(`/michat?msg=${msg}`)
}
const tomigpt_chat = (item) => {
  router.push(`/michat?list_id=${item.id}`)
}
async function getHistory(p) {
  if (p == 1) {
    pageNum.value = 1
    hasMore.value = true
    dialogueList.value = []
  }
  if (!hasMore.value) {
    return
  }
  const response = await request.get(
    `/system/chat_list/list?pageNum=${pageNum.value}&pageSize=${pageSize.value}`
  )
  if (response.code !== 200) {
  }
  else {
    console.log(response, '---p')

    const data = dialogueList.value
    const page = pageNum.value
    dialogueList.value = data.concat(response.rows)
    if (response.total === dialogueList.value.length) {
      hasMore.value = false
    }
    else {
      pageNum.value = page + 1
    }
  }
}
getHistory()

function goPage() {
  router.push('/assistant')
}
onMounted(() => {
  nextTick(() => {
    inputRef.value.focus()
  })
})
</script>

<style scoped lang="less">
.miGpt {
  width: 100%;
  height: 100%;

  .no-data {
    text-align: center;
    line-height: 100px;
    color: #abb7cc;
  }

  .migpt-header {
    width: 100%;
    height: 96px;
    background: #f5f7fa;
    border-radius: 0px 0px 0px 0px;
    border: 1px solid #d3dae5;
    padding: 24px;
    font-weight: 400;
    line-height: 30px;
    font-size: 20px;
    color: #272b33;
    display: flex;
    align-items: center;

    .page-back {
      width: 70px;
      border-right: 1px solid #d3dae5;
      margin: 0 16px;
      font-weight: 400;
      font-size: 14px;
      cursor: pointer;
      color: #021f51;
    }

    .introduce {
      font-weight: 400;
      font-size: 12px;
      color: #abb7cc;
      line-height: 14px;
    }
  }

  .migpt-content {
    width: 100%;
    display: flex;

    .migpt-content-left {
      width: 21%;
      min-height: calc(100vh - 60px);
      padding: 24px 0 24px 24px;
      background: #e9ebf7;
      border-radius: 8px 8px 8px 8px;
      overflow: hidden;

      .migpt-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin-bottom: 29px;
      }

      .migpt-search-input {
        margin-top: 24px;
      }

      .migpt-dialogue-history {
        .migpt-dialogue-item {
          display: flex;
          align-items: center;
          justify-items: center;
          font-weight: 400;
          font-size: 14px;
          color: #272b33;
          line-height: 50px;
          cursor: pointer;

          img {
            width: 20px;
            margin-right: 5px;
          }
        }
      }
    }

    .migpt-content-right {
      padding: 50px 0;

      flex: 1;
      overflow: hidden;

      .migpt-content-right-box {
        margin: 0 auto;
        width: 992px;
      }

      .migpt-content-right-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        line-height: 28px;
        margin-bottom: 16px;
      }

      .migpt-dialogue {
        width: 944px;
        height: 104px;
        background: #ffffff;
        box-shadow: 0px 2px 12px 0px rgba(2, 31, 81, 0.1);
        border-radius: 16px 16px 16px 16px;
        border: 1px solid #d3dae5;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-items: center;
        padding: 0 16px;

        input {
          border: 0;
          height: 104px;
        }

        .send-btn {
          width: 56px;
          height: 40px;
          background-image: url("/images/home/send.png");
          background-position: center;
          background-size: contain;
          background-repeat: no-repeat;
        }
      }

      .search-tips {
        font-weight: 400;
        font-size: 14px;
        color: #6b7380;
        margin: 16px auto 36px;
        text-align: left;

        .tips {
          cursor: pointer;
        }

        span {
          margin-right: 16px;
        }
      }

      .search-tips .tips:hover {
        color: #021f51;
      }

      .content-title {
        font-weight: bold;
        font-size: 18px;
        color: #272b33;
        line-height: 21px;
        text-align: left;
        margin-bottom: 16px;
      }

      .enterprise-knowledge {
        display: flex;
        margin-bottom: 48px;
        gap: 24px;

        .enterprise-knowledge-item {
          font-size: 16px;
          color: #272b33;
          cursor: pointer;
          width: 150px;
          height: 100px;
          background: #ffffff;
          border-radius: 8px 8px 8px 8px;
          text-align: center;

          img {
            margin: 5px 0;
          }
        }

        .create {
          border: 1px dashed #409eff;

          img {
            width: 56px;
          }
        }
      }
    }
  }
}
</style>
<style lang="less">
.dialogue-input {
  .el-textarea__inner {
    box-shadow: none;
  }

  .el-textarea__inner.is-focus {
    box-shadow: none !important;
  }

  .el-textarea__inner:hover {
    box-shadow: none !important;
  }
}
</style>
