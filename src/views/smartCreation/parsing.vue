<template>
  <div class="parsing">
    <div class="parsing-content">
      <div class="parsing-content-left">
        <div class="parsing-content-left-tit">历史对话</div>
        <!-- <el-input class="chat-search-input" placeholder="输入历史对话关键词" :suffix-icon="Search"></el-input> -->

        <chatHistory
          :dialogueList="dialogueList"
          :chatListId2="chatListId2"
          :getHistory="getHistory"
          :hasMore="hasMore"
        />
      </div>
      <div class="parsing-content-right">
        <div class="chat-content-right-box">
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="upload-box">
                <div class="parsing-type">
                  <div>类型：</div>
                  <div
                    v-for="item in categoryInfo"
                    :class="[
                      'parsing-type-text',
                      categoryId == item.id ? 'active' : '',
                    ]"
                    @click="changeType(item.id)"
                  >
                    {{ item.name }}
                  </div>
                </div>
                <office :url="filePath" :type="fileType" v-if="filePath" />
                <upload
                  :categoryId="categoryId"
                  :getUpload="getUpload"
                  v-else
                />

                <div class="illustrate" v-if="!filePath">
                  支持格式说明 文档：doc、docx、pdf、txt
                  <p>图片：png、jpg、jpeg</p>
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="parsing-chat">
                <div class="msg-header" v-if="filePath">
                  <div class="ellipsis">{{ fileName }}</div>
                </div>
                <div class="tip" v-if="filePath">
                  针对这篇文档，您可以根据以下合适模板提取您的数据：
                </div>
                <div class="parsing-type chat-parsing-type" v-if="filePath">
                  <div
                    v-for="item in bycategoryList"
                    :class="['parsing-type-text']"
                    @click="parsingChat(item.id)"
                  >
                    {{ item.title }}
                  </div>
                </div>
                <chatwindow
                  v-if="filePath"
                  :parentProp="dataFromParent"
                  :agentText="agentText"
                  :typing="typing"
                  :isInput="false"
                  :tip="false"
                />
              </div>
            </el-col>
          </el-row>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import request from "@/utils/request";
import chatHistory from "../components/chatHistory.vue";
import office from "../knowledgeManagement/office.vue";
import upload from "./components/upload.vue";
import chatwindow from "./components/chatwindow.vue";

import { fetchEventSource } from "@microsoft/fetch-event-source";
import { useUserStore } from "@/store/user";
import { fa } from "element-plus/es/locale/index.mjs";
const userStore = useUserStore();

const router = useRouter();
const route = useRoute();
const typing = ref(false);
const dialogueList = ref([]);

const fileId = ref(null);
const token = userStore.token; // 假设你的token存储在用户状态中

const pageNum = ref(1);
const pageSize = ref(15);
const hasMore = ref(true);
const categoryInfo = ref([]);
const categoryId = ref(null);
const fileType = ref(null);
const filePath = ref(null);
const bycategoryList = ref([]);
const dataFromParent = ref([]);
const templateId = ref(null);
const agentText = ref("");
const fileName = ref(null);
const chatListId = ref(null);

const byCategory = () => {
  axios
    .post(
      import.meta.env.VITE_MODEL_API_URL +
        "/doc_parsing_chat/list_template_id_by_category?category_id=" +
        categoryId.value,

      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    )
    .then((res) => {
      console.log(res);
      bycategoryList.value = res.data.data;
    });
};
const parsingChat = (id) => {
  templateId.value = id;
  console.log(id);
  if (!chatListId.value) {
    addchatList({
      title: "解析：" + fileName.value,
      chatType: 5,
      fileName: fileName.value,
      filePath: filePath.value,
      modelId: fileId.value
    });
  }

  getAgent();
};
const getAgent = async () => {
  const ctrl = new AbortController();
  let data = dataFromParent.value;
  agentText.value = "";

  dataFromParent.value = data.concat({
    headImg: "/images/home/aiimage.png",
    name: "AI说明书",
    time: "09：12 AM",
    content: "",
    chatType: 5,
    type: "assistant",
  });
  let agentArray = dataFromParent.value;

  fetchEventSource(
    import.meta.env.VITE_MODEL_API_URL +
      "/doc_parsing_chat/doc_parsing_chat_stream_wenxue?template_id=" +
      templateId.value +
      "&file_id=" +
      fileId.value,
    {
      method: "POST",

      headers: {
        Authorization: "",

        "Content-Type": "application/json",
      },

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

        addchatDetails({
          content: agentText.value,
          type: "assistant",
          isNew: 0,
          sessionListId: chatListId.value,
          chatType: 5,
        });
        dataFromParent.value = agentArray;
        // ?content=${agentText.value}&type=assistant&readFileListId=${readId.value}
        // request.post(`/system/read_file`, {
        //   content: agentText.value,
        //   type: "assistant",
        //   readFileListId: readId.value,
        // });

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

const addchatList = async (option) => {
  const response = await request.post(`/system/chat_list`, option);
  if (response.code === 200) {
    chatListId.value = response.data.id;
    getHistory();
  } else {
    console.log(`操作失败: ${response.message || "未知错误"}`);
  }
};
const addchatDetails = async (option) => {
  const response = await request.post(`/system/chat_details`, option);
  if (response.code === 200) {
    console.log("操作成功");
  } else {
    console.log(`操作失败: ${response.message || "未知错误"}`);
  }
};
const getChatDetailsList = async (chatListId) => {
  const response = await request.get(
    `/system/chat_details/list?sessionListId=${chatListId}&pageNum=1&pageSize=12`
  );
  if (response.code === 200) {
    console.log("操作成功");
    dataFromParent.value = [];
    agentText.value = "";
    dataFromParent.value = response.data;
  } else {
    console.log(`操作失败: ${response.message || "未知错误"}`);
  }
};
const changeType = (id) => {
  categoryId.value = id;
  byCategory();
};

const getUpload = (url, type, id, name) => {
  console.log(url, type, "---aaaavvv");
  filePath.value = url;
  fileType.value = type;
  fileId.value = id;
  fileName.value = name;
};

// 获取模版类别
const getTemplateType = () => {
  axios
    .post(
      import.meta.env.VITE_MODEL_API_URL +
        "/doc_parsing_chat/list_parsing_category_info",

      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    )
    .then((res) => {
      console.log(res);
      categoryInfo.value = res.data.data;
      categoryId.value = res.data.data[0].id || "";
      byCategory();
    });
};
getTemplateType();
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
// if (route.query) {
//   const { modelId } = route.query;
//   fileId.value = modelId || null;
//   if (route.query.chatid) {
//     getChatDetailsList(route.query.chatid);
//     console.log( route.query.filePath,'===== route.query.filePath')
//     filePath.value = route.query.filePath;
//     fileType.value = route.query.name.split(".").pop();
//     fileName.value = route.query.name;
//   }
// }
watch(
  () => route.query.chatid,
  (newValue) => {
    console.log(newValue,'---newValue')
    if (route.query.chatid) {
    getChatDetailsList(route.query.chatid);
    console.log( route.query.filePath,'===== route.query.filePath')
    filePath.value = route.query.filePath;
    fileType.value = route.query.name.split(".").pop();
    fileName.value = route.query.name;
  }
  },
  { immediate: true }
)
getHistory();

// 生命周期钩子
</script>

<style scoped lang="less">
.parsing {
  width: 100%;
  height: 100%;
  .parsing-content {
    width: 100%;
    height: 100%;

    display: flex;
    .parsing-content-left {
      width: 21%;
      height: calc(100vh - 60px);
      padding: 24px 0 24px 24px;
      background: #e9ebf7;
      .parsing-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
        margin-bottom: 29px;
      }
    }
    .parsing-content-right {
      flex: 1;
      overflow: hidden;
      height: 100%;
      padding-bottom: 24px;
      .chat-content-right-box {
        margin: 0 auto;
        width: 100%;
        height: 100%;
        position: relative;
        padding: 20px;
        .illustrate {
          font-size: 12px;
          color: #878baa;
          line-height: 30px;
        }
      }
      .upload-box {
        width: 100%;
        height: 85vh;
        background: #fff;
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.05);
        overflow-y: scroll;
        overflow-x: hidden;
      }
      .parsing-chat {
        width: 100%;
        height: 85vh;
        background: rgba(255, 255, 255, 0.5);
        border-radius: 8px;
        box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.05);
        overflow-y: scroll;
        .msg-header {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 50px;
          padding: 0 20px;
          border-bottom: 1px solid #e5e6eb;
          background-color: #fff;
          color: #000c;
          font-size: 12px;
          font-weight: 500;
        }
        .ellipsis {
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 100%;
        }
        .tip {
          width: 100%;
          padding: 10px 20px;
          background-color: #fff;
          font-weight: 500;
          font-size: 12px;
          color: #0006;
        }
      }
      .parsing-type {
        display: flex;
        margin-bottom: 20px;
        font-size: 12px;
        justify-items: center;
        align-items: center;
        .parsing-type-text {
          margin-left: 10px;
          padding: 5px;
          border: 1px solid #e9e9ed;
          border-radius: 5px;
          white-space: nowrap;
          color: #000c;
          cursor: pointer;
          font-size: 12px;
          transition: 0.4s;
        }
        .parsing-type-text.active {
          background: #1c8c491a;
          border-color: #1c8c491a;
          color: #1c8c49;
        }
      }
      .chat-parsing-type {
        background: #fff;
        padding: 10px;
      }
      .chat-parsing-type {
        .parsing-type-text:hover {
          background: #1c8c491a;
          border-color: #1c8c491a;
          color: #1c8c49;
        }
      }
    }
  }
}
</style>
<style lang="less">
.parsing {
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
.parsing-menu {
  width: 100%;
  --el-menu-bg-color: transparent;
  --el-menu-text-color: #909399;
  --el-menu-active-color: #021f51;
}
</style>
