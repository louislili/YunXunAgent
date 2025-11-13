<template>
  <div class="chat">
    <div class="chat-header">
      <div class="page-back" @click="toBack">
        返回
      </div>
      <!-- <div>
        <div>行业知识助理</div>
        <div class="introduce">
          管理你的企业知识，业务知识
        </div>
      </div> -->
      <!-- <div class="cue-word">
        <div class="word">
          <el-icon class="word-svg" :size="12" color="#ffffff">
            <Select />
          </el-icon>
          已连接 业务数据库
        </div>
        <div class="word">
          <el-icon class="word-svg" :size="12" color="#ffffff">
            <Select />
          </el-icon>
          已连接 业务知识库
        </div>
      </div> -->
    </div>
    <div class="chat-content">
      <div class="chat-content-left">
        <office :url="url" :type="fileType" />
      </div>
      <div class="chat-content-right">
        <div class="chat-content-right-box">
          <chatwindow
            :parentProp="dataFromParent"
            :sendAgent="getAgent"
            :toChatList="toChatList"
            :agentText="agentText"
            :typing="typing"
            :changeTyping="changeTyping"
            :messageJson="messageJson"
            :tip="false"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ArrowLeft } from "@element-plus/icons-vue";
import { useUserStore } from "@/store/user";
import office from "./office.vue";
import axios from "axios";
import chatwindow from "../miGpt/components/chatwindow.vue";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { ElMessage, ElLoading } from "element-plus";
import request from "@/utils/request";

const userStore = useUserStore();
const token = userStore.token; // 假设你的token存储在用户状态中
const fileType = ref("");
const url = ref("");
const fileId = ref("");
const dataFromParent = ref([]);
const router = useRouter();
const route = useRoute();
console.log(route.query, "----route.query");

// 变量声明
const chatListId = ref();
const toChatListData = ref([]);
const dialogueList = ref([]);
const agentText = ref("");
const typing = ref(true);
const messageJson = ref([]);
const readId = ref("");
// 获取预制问题
typing.value = true;
const getPresetProblem = async () => {
  typing.value = true;

  const loading = ElLoading.service({
    lock: true,
    text: "文件解析中...",
    background: "rgba(0, 0, 0, 0.7)",
  });
  axios
    .post(
      import.meta.env.VITE_MODEL_API_URL +
        "/doc_chat/generate_preset_problem?file_id=" +
        fileId.value,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
    .then((res) => {
      let data = dataFromParent.value;
      // 获取大纲
      axios
        .post(
          import.meta.env.VITE_MODEL_API_URL +
            "/doc_chat/non_stream_chat?file_id=" +
            fileId.value +
            "&question=总结一下大纲",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        .then((r) => {
          loading.close();
          typing.value = false;

          dataFromParent.value = data.concat({
            headImg: "/images/home/aiimage.png",
            name: "AI说明书",
            time: "09：12 AM",
            content: "",
            chatType: 6,
            problemData: res.data.data.question,
            outline: r.data.data.data,
            type: "assistant",
          });
        });

      console.log("res.data.question,", res.data);
    });
};

const getHistory = async () => {
  const response = await request.get(
    "/system/chat_list/list?pageNum=1&pageSize=20"
  );
  if (response.code === 200) {
    dialogueList.value = response.rows;
  }
};

const getChatDetailsList = async () => {
  const response = await request.get(
    `/system/read_file/list?readFileListId=${readId.value}&pageNum=1&pageSize=10000`
  );
  if (response.code === 200) {
    console.log("操作成功");
    dataFromParent.value = [];
    agentText.value = "";
    dataFromParent.value = response.data;
    typing.value = false;

  } else {
    console.log(`操作失败: ${response.message || "未知错误"}`);
  }
};
if (route.query) {
  const { filePath, modelId, title, type, readFileListId, isnew } = route.query;
  url.value = filePath;
  fileId.value = modelId;
  fileType.value = type;
  readId.value = readFileListId;
  if (!isnew) {
    getChatDetailsList();
  } else {
    getPresetProblem();
  }
}
const changeTyping = (val) => {
  typing.value = val;
};
var timeData;

const getAgent = async (question) => {
  let datas = dataFromParent.value;
  agentText.value = "";
  messageJson.value = [];
  dataFromParent.value = datas.concat({
    headImg: "/images/home/headportrait.png",
    name: "我",
    time: "09：12 AM",
    content: question,
    chatType: 0,
    type: "user",
  });

  await request.post(`/system/read_file`, {
    content: question,
    type: "user",
    readFileListId: readId.value,
  });
  removeQueryParams();

  const params = {};
  typing.value = true;
  const ctrl = new AbortController();
  let data = dataFromParent.value;

  dataFromParent.value = data.concat({
    headImg: "/images/home/aiimage.png",
    name: "AI说明书",
    time: "09：12 AM",
    content: "",
    chatType: 0,
    type: "assistant",
  });

  // 回答

  let agentArray = dataFromParent.value;
  fetchEventSource(
    import.meta.env.VITE_MODEL_API_URL +
      "/doc_chat/stream_chat?question=" +
      question +
      "&file_id=" +
      fileId.value,
    {
      method: "POST",

      headers: {
        Authorization: "",

        "Content-Type": "application/json",
      },

      body: JSON.stringify([{ question: question, web_search: true }]),

      signal: ctrl.signal,

      openWhenHidden: true,

      onmessage(msg) {
        if (msg.data) {
          console.log("SSE接收信息", msg.data, JSON.parse(msg.data));
          const match = JSON.parse(msg.data);
          if (match.data) {
            const contentValue = match.data;
            agentText.value += contentValue;
          }
        } else {
          console.log("SSE接收信息 非指定类型", msg);
        }
      },

      onclose() {
        console.log("SSE接收信息 断开"); // 监听后端断开，前端主动断开
        typing.value = false;
        agentText.value = agentText.value;

        agentArray[agentArray.length - 1].content = agentText.value;
        agentArray[agentArray.length - 1].messageJson = messageJson.value;

        dataFromParent.value = agentArray;
        // ?content=${agentText.value}&type=assistant&readFileListId=${readId.value}
        request.post(`/system/read_file`, {
          content: agentText.value,
          type: "assistant",
          readFileListId: readId.value,
        });

        ctrl.abort();
      },

      onerror(err) {
        console.log("SSE接收信息 异常");
        typing.value = false;

        throw err; //必须throw才能停止
      },
    }
  );
};

const removeQueryParams = () => {
  router.replace({ query: {} }).catch((err) => {
    console.error("Failed to remove query parameters:", err);
  });
};

const toChatList = (e) => {
  toChatListData.value.push({ ai_message: e });
};

const toBack = () => {
  router.back();
};
</script>

<style scoped lang="less">
.chat {
  width: 100%;
  height: 100%;
  .chat-header {
    width: 80px;
    height: 35px;
    border-radius: 5px;
    border: 1px solid rgba(255,255,255,.5);
    font-size: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    top: 80px;
    color: #000;
    background: rgba(255,255,255,.5);
    left: 20px;
    z-index: 1;
    cursor: pointer;
  }
  .chat-content {
    width: 100%;
    padding: 0 24px;
  height: 100%;

    display: flex;
    .chat-content-left {
      width: 50%;

      background: #ffffff;
      padding: 24px 0 24px 24px;
      border-radius: 8px 8px 8px 8px;
      text-align: center;
      overflow-y: scroll;
      img {
        margin: 0 auto;
        width: 90%;
      }
    }
    .chat-content-right {
      flex: 1;
      overflow: hidden;
      height: 100%;
      padding-bottom: 24px;

      .chat-content-right-box {
        width: 100%;
        height: 100%;
      }
    }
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
