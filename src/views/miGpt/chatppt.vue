<template>
  <div class="chat">
    <div class="chat-content">
      <div class="chat-content-left">
        <div class="chat-content-left-tit">历史对话</div>

        <chatHistory :dialogueList="dialogueList" :chatListId2="tomigpt_chat" :getHistory="getHistory"/>

      </div>
      <div class="chat-content-right">
        <div class="chat-content-right-box">
          
          <div class="pdf-img" v-if="dataFromParent.length === 0">
            <img src="data:image/png;base64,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" />
            <div>已选模板：{{pptName}}</div>
          </div>
          <chatwindow
            :parentProp="dataFromParent"
            :isppt="true"
            :sendAgent="getAgent"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route = useRoute()
import { Search, ArrowLeft } from '@element-plus/icons-vue'
import chatwindow from './components/chatPptwindow.vue'
import request from '@/utils/request'
import axios from 'axios'
import { useUserStore } from '@/store/user'
import chatHistory from '../components/chatHistory.vue'

const pptName = ref('')
pptName.value = route.query.name
const propertyName = ref()
const dataFromParent = ref([

])
const dialogueList = ref([
])

// [
//   {
//     headImg: "images/home/headportrait.png",
//     name: "我",
//     time: "09：12 AM",
//     msg: "如何为我们的新车型制作一份吸引人的营销方案？",
//     chatType: 0,
//     uid: "1001",
//   },
//   {
//     headImg: "images/home/aiimage.png",
//     name: "AI说明书",
//     time: "09：12 AM",
//     msg: '<div><h1>要为您的全新车型制作一份吸引人的营销方案，我们可以遵循以下步骤：</h1>车型数据导入：首先，请提供您的车型详细信息，包括车型名称、价格、配置、特点等。这将帮助我更好地理解您的车型，并为其定制合适的营销方案。 目标市场分析：确定您的目标客户群体。例如，您的车型可能更适合年轻专业人士、家庭用户或商务人士。了解目标客户的需求和偏好对于制定有效的营销策略至关重要。 竞争分析：分析同级别车型的市场表现，了解它们的优势和不足。这有助于我们找到您的车型在市场中的独特卖点。 定制营销方案：基于以上分析，我将为您的车型定制一份营销方案。这可能包括： 广告文案：突出车型的独特卖点和优势。 视觉素材：如吸引人的图片和视频，展示车型的外观、内饰和功能。 推广策略：建议如何在不同的营销渠道（如社交媒体、在线广告、车展等）上推广您的车型。<h6 style="line-height:50px;border-top:1px solid #D3DAE5;margin-top:10px;">查询到两个知识点并总结：</h6><div style="display:flex;   display: flex;justify-content: space-between;"><div style="width: 411px;height: 72px;padding:20px;background: #F5F7FA;border-radius: 8px 8px 8px 8px;border: 1px solid #D3DAE5;"><p style="font-weight: 400; font-size: 14px; color: #272B33; line-height: 16px;">2024新能源车盘点，106款新车背后的野心与存亡…</p><span style="font-weight: 400; font-size: 12px; color: #A8B0BC;">https//new.qq.com/rain/202403042jdkffkf</span></div></div></div>',
//     chatType: 0,
//     uid: "1002",
//   },
// ]

const toBack = () => {
  router.back()
}
async function getHistory() {
  const response = await request.get('/system/chat_list/list?pageNum=1&pageSize=20')
  if (response.code === 200) {
    dialogueList.value = response.rows
  }
  else {
  }
}
const tomigpt_chat = (item) => {
  router.push(`/michat?list_id=${item.id}`)
}
const getAgent = async (question) => {
  dataFromParent.value = []
  const datas = dataFromParent.value
  dataFromParent.value = datas.concat({
    headImg: 'images/home/headportrait.png',
    name: '我',
    time: '09：12 AM',
    msg: question,
    chatType: 0,
    uid: '1001',
  })

  // const response = await axios.post(
  //   import.meta.env.VITE_MODEL_API_URL +
  //     "/db_chat/stream_chat?question=" +
  //     question,
  //   "",
  //   {
  //     headers: {
  //       Authorization: `Bearer ${token}`,
  //     },
  //   }
  // );

  // let index = response.data.indexOf("data: ") + "data: ".length;
  // let result = response.data.substring(index);
  const data = dataFromParent.value
  dataFromParent.value = data.concat({
    headImg: 'images/home/aiimage.png',
    name: 'AI说明书',
    time: '09：12 AM',
    msg: '',
    chatType: 0,
    uid: '1002',
  })
  // console.log(result, "---data");
}

onMounted(() => {
  getHistory()

  if (route.query.msg) {
    getAgent(route.query.msg)
  }
})
</script>

<style scoped lang="less">
.chat {
  width: 100%;
  height: 100%;
  .chat-header {
    width: 100%;
    height: 96px;
    border-radius: 0px 0px 0px 0px;
    padding: 24px;
    font-weight: 400;
    line-height: 30px;
    font-size: 20px;
    color: #272b33;
    display: flex;
    align-items: center;

    .page-back {
      width: 70px;
      margin: 0 16px;
      font-weight: 400;
      font-size: 16px;
      cursor: pointer;
      color: #021f51;
    }
    .introduce {
      font-weight: 400;
      font-size: 12px;
      color: #abb7cc;
      line-height: 14px;
    }
    .cue-word {
      display: flex;
      align-items: center; /* 垂直居中 */
      justify-content: center; /* 水平居中 */
      width: 330px;
      margin-left: auto;
      .word {
        display: flex;
        align-items: center; /* 垂直居中 */
        justify-content: center; /* 水平居中 */
        background: #24b253;
        border-radius: 20px;
        border: 1px solid #24b253;
        font-weight: 400;
        font-size: 12px;
        color: #ffffff;
        padding: 2px 14px;
        margin-right: 16px;
        right: 0;
      }
      .word-svg {
        margin-right: 5px;
      }
    }
  }
  .chat-content {
    width: 100%;
    display: flex;
    .chat-content-left {
      width: 21%;
      height: calc(100vh - 60px);
      background: #e9ebf7;
      padding: 24px 0 24px 24px;
      overflow-y: scroll;
      border-radius: 8px 8px 8px 8px;
      .chat-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin-bottom: 29px;
      }
      .chat-search-input {
        margin-top: 24px;
      }
      .chat-dialogue-history {
        .chat-dialogue-item {
          display: flex;
          align-items: flex-start;
          justify-items: center;
          font-weight: 400;
          font-size: 14px;
          color: #272b33;
          margin-bottom: 20px;
          line-height: 20px;

          cursor: pointer;
          img {
            width: 20px;
            margin-right: 5px;
          }
        }
      }
    }
    .chat-content-right {
      flex: 1;
      overflow: hidden;

      .chat-content-right-box {
        margin: 0 auto;
        width: 992px;
      }
    }
  }
}
.pdf-img {
  width: 420px;
  border-radius: 10px;
  overflow: hidden;
  margin-top: 200px;
  margin: 10vh auto 0;
  img {
    width: 420px;
  }
  div {
    width: 420px;
    height: 48px;
    text-align: center;
    line-height: 48px;
    background: #fff;
    color: #a8b0bc;
  }
}
</style>
<style lang="less">
.dialogue-input {
  .el-input__wrapper {
    box-shadow: none;
  }
  .el-input__wrapper.is-focus {
    box-shadow: none !important;
  }
  .el-input__wrapper:hover {
    box-shadow: none !important;
  }
}
</style>
