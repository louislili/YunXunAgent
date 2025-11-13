<template>
  <div class="draw">
    <div class="draw-content">
      <div class="draw-content-left">
        <div class="draw-content-left-tit">历史对话</div>
        <!-- <el-input class="chat-search-input" placeholder="输入历史对话关键词" :suffix-icon="Search"></el-input> -->

        <chatHistory
          :dialogueList="dialogueList"
          :chatListId2="chatListId2"
          :getHistory="getHistory"
          :hasMore="hasMore"
        />
      </div>
      <div class="draw-content-right">
        <div class="chat-content-right-box">
          <div class="pen" v-if="dataFromParent.length === 0">
            <img src="/images/Glass/draw.png" alt="" />
          </div>

          <inspiration :changeSlot="changeSlot" class="inspiration" />

          <chatwindow
            :parentProp="dataFromParent"
            :sendAgent="getAgent"
            :upchatList="upchatList"
            :toChatList="toChatList"
            :agentText="agentText"
            :typing="typing"
            :tip="false"
            :changeTyping="changeTyping"
            chatPlaceholder="点击输入绘画需求"
            :messageJson="messageJson"
          >
          </chatwindow>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted,watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import request from "@/utils/request";
import chatwindow from "../miGpt/components/chatwindow.vue";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import chatHistory from "../components/chatHistory.vue";

const router = useRouter();
const route = useRoute();
const dataFromParent = ref([]);
const typing = ref(false);
const agentText = ref("");
const messageJson = ref([]);
const dialogueList = ref([]);
const uploadNum = ref(0);

const fileId = ref(null);

const pageNum = ref(1);
const pageSize = ref(15);
const hasMore = ref(true);

if (route.query) {
  const { modelId } = route.query;
  fileId.value = modelId || null;
}

const getAgent = async (question) => {
  fileId.value = ''
  agentText.value = "";
  messageJson.value = [];
  dataFromParent.value = []
  let datas = dataFromParent.value;

  dataFromParent.value = datas.concat({
    headImg: "/images/home/headportrait.png",
    name: "我",
    time: "09：12 AM",
    content: question,
    chatType: 0,
    type: "user",
  });
  addchatDetails({
    content: question,
    type: "user",
    isNew: fileId.value ? 0 : 1,
    sessionListId: fileId.value,
    chatType: 4,
  });
  typing.value = true;
  const ctrl = new AbortController();
  let data = dataFromParent.value;

  dataFromParent.value = data.concat({
    headImg: "/images/home/aiimage.png",
    name: "AI说明书",
    time: "09：12 AM",
    content: "",
    chatType: 4,
    type: "assistant",
  });

  // 回答
  let agentArray = dataFromParent.value;

  axios
    .post(
      import.meta.env.VITE_MODEL_API_URL +
        "/draw_chat/draw_chat?question=" +
        question,
      {
        // 配置上传进度事件的监听
        onUploadProgress: (progressEvent) => {
          // 计算上传的百分比
          const progressStatus = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          // 这里可以更新UI，显示上传进度
          uploadNum.value = progressStatus;
        },
      }
    )
    .then((res) => {
      pollStatus(res.data.data.id);
    });

  // ------------------------
};
async function pollStatus(taskId) {
  try {
    const response = await axios.post(
      import.meta.env.VITE_MODEL_API_URL +
        `/draw_chat/get_task_status?task_id=${taskId}`
    );
    const { data } = response;
    // 假设状态字段是 'status'，完成状态是 'completed'
    if (data.data.status == 3) {
      console.log("绘画任务已完成！");
      let agentArray = dataFromParent.value;
      // 任务完成，可以执行一些后续操作
      agentArray[agentArray.length - 1].content = data.data.raw_storage_path;
      agentArray[agentArray.length - 1].chatType = 4;

      dataFromParent.value = agentArray;
      typing.value = false;
      addchatDetails({
          content: JSON.stringify(data.data.raw_storage_path),
          type: "assistant",
          isNew: fileId.value ? 0 : 1,
          sessionListId: fileId.value,
          chatType: 4,
        });
      getHistory(1)
      // ...
      return;
    }
    if (data.data.status == 4) {
      console.log("绘画任务失败！");
      let agentArray = dataFromParent.value;
      // 任务完成，可以执行一些后续操作
      agentArray[agentArray.length - 1].content = data.data.answer;
      agentArray[agentArray.length - 1].chatType = 0;

      dataFromParent.value = agentArray;
      agentText.value=data.data.answer;
      typing.value = false;

      // ...
      return;
    }
    console.log(`当前状态：${data.data}`);
    // 如果任务未完成，则等待一段时间后再次轮询
    setTimeout(() => pollStatus(taskId), 5000);
  } catch (error) {
    console.error("检查绘画任务状态时发生错误:", error);
    // 处理错误，例如重试或者停止轮询
    // ...
  }
}
const addchatDetails = async (option) => {
  const response = await request.post(`/system/chat_details`, option);
  if (response.code === 200) {
    console.log("操作成功");
    fileId.value = response.data.sessionListId;
  } else {
    console.log(`操作失败: ${response.message || "未知错误"}`);
  }
};

const chatListId2 = (item) => {
  fileId.value = item.id;
  getChatDetailsList();
};

const getChatDetailsList = async () => {
  const response = await request.get(
    `/system/chat_details/list?sessionListId=${fileId.value}&pageNum=1&pageSize=10000`
  );
  if (response.code === 200) {
    console.log("操作成功");
    dataFromParent.value = [];
    agentText.value = "";
    let data = response.data;
    data[1].content = JSON.parse(data[1].content)

    dataFromParent.value = data;
    typing.value = false;
  } else {
    console.log(`操作失败: ${response.message || "未知错误"}`);
  }
};

const changeTyping = (val) => {
  typing.value = val;
};

const getHistory = async (p) => {
  if (p == 1) {
    pageNum.value = 1;
    hasMore.value = true;
    dialogueList.value = [];
  }
  if (!hasMore.value) {
    return;
  }
  const response = await request.get(
    `/system/chat_list/list?pageNum=${pageNum.value}&pageSize=${pageSize.value}`
  );

  if (response.code === 200) {
    typing.value = false;
    let data = dialogueList.value;
    let page = pageNum.value;
    dialogueList.value = data.concat(response.rows);
    if (response.total === dialogueList.value.length) {
      hasMore.value = false;
    } else {
      pageNum.value = page + 1;
    }
  }
};
getHistory();
// 生命周期钩子
onMounted(() => {
  if (route.query.chatid) {
    fileId.value = route.query.chatid;
    getChatDetailsList();
  }
});
watch(
  () => router.currentRoute.value,
  (newValue) => {
    fileId.value = route.query.chatid;
    getChatDetailsList();
  },
  { immediate: true }
)
</script>

<style scoped lang="less">
.draw {
  width: 100%;
  height: 100%;
  .draw-content {
    width: 100%;
    height: 100%;

    display: flex;
    .draw-content-left {
      width: 21%;
      height: calc(100vh - 60px);
      padding: 24px 0 24px 24px;
      background: #e9ebf7;
      .draw-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin-bottom: 29px;
      }
    }
    .draw-content-right {
      flex: 1;
      overflow: hidden;
      height: 100%;
      padding-bottom: 24px;
      .chat-content-right-box {
        margin: 0 auto;
        width: 992px;
        height: 100%;
        position: relative;

        .pen {
          // background-image: url("/images/pic_create-ClZbD3pZ.png");
          // background-repeat: no-repeat;
          // background-size: contain;
          // background-position: center 100px;
          // height: 500px;
          padding: 0 30px;
          position: absolute;
          text-align: center;
          width: 100%;
          img {
            width: 800px;
            margin: 0 auto;
          }
          .sub {
            margin: 0 auto;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 20px 20px;
            background-color: rgba(255, 255, 255, 0.5);
            border-radius: 5px;
            img {
              margin: 0 auto;
              width: 70px;
            }
            .sub-title {
              font-size: 14px;
              font-weight: 500;
              margin-top: 10px;
              margin-bottom: 10px;
              color: #333;
            }
            .suggestion {
              font-size: 12px;
              text-align: center;
              color: gray;
              line-height: 20px;
            }
          }
        }
      }
    }
  }
}
</style>
<style lang="less">
.draw{
  .el-image {
  width: 100%;
  height: 200px;
}
}
.slot-button {
  background-color: #e6f7fa;
  color: #00748c;
  border-radius: 2px;
  padding: 2px;
  margin: 2px;
  font-size: 14px;
  cursor: pointer;
}
.slot-div {
  user-modify: read-write-plaintext-only;
  -webkit-user-modify: read-write-plaintext-only;
  border-width: 0;
  resize: none;
  outline: none;
  el-button {
    outline: none;
    border: none;
    letter-spacing: inherit;
    cursor: inherit;
    -webkit-user-modify: read-only;
    cursor: pointer;
  }
}
my-input .replace:focus-visible,
.my-input .replace.outline {
  border-width: 2px;
  resize: both;
  outline: #000 auto 0.0625rem;
}
.draw-menu {
  width: 100%;
  --el-menu-bg-color: transparent;
  --el-menu-text-color: #909399;
  --el-menu-active-color: #021f51;
}
</style>
