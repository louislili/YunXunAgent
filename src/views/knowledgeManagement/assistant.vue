<template>
  <div class="assistant">
    <div class="assistant-content">
      <div class="assistant-content-left">
        <div class="assistant-content-left-tit">历史记录</div>
        <div class="assistant-build" @click="handleClick">上传新文档</div>
        <div
          class="assistant-dialogue-history"
          v-infinite-scroll="load"
          v-if="dialogueList.length"
          :infinite-scroll-distance="100"
        >
          <div
            class="assistant-dialogue-item"
            @click="toPage(item)"
            v-for="item in dialogueList"
          >
            <img src="/images/home/voice.png" alt="" />
            <div class="assistant-dialogue-box">
              <div class="assistant-dialogue-title">{{ item.title }}</div>
              <span>{{ item.creationTime }}</span>
            </div>
            <div class="chat-dialogue-btn">
              <el-button
                size="large"
                style="font-size: 20px"
                type="danger"
                link
                @click.stop="handleDetailChat(item)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
        <div class="more">
          {{ hasMore ? (isIng ? "正在加载..." : "") : "没有更多" }}
        </div>
      </div>
      <div class="assistant-content-right">
        <div class="assistant-content-right-box">
          <div class="search-tips">
            <span
              >上传一篇文档，可以针对文档内容进行问题解答，迎接更智能，更直观的处理文档方式。</span
            >
          </div>
          <!-- 上传 -->
          <div class="assistant-upload">
            <!-- <div class="assistant-upload-header">
            <div class="assistant-upload-header-left">
              <img src="/images/home/fileAdd.png" />
            </div>
            <div class="assistant-upload-right">
              <div>点击上传，或拖动文档到这里</div>
              <div class="introduce">支持PDF文件，文件大小不能超过30M</div>
            </div>
          </div> -->
            <!-- <el-input
            class="assistant-upload-input"
            placeholder="输入PDF文档链接"
            :suffix-icon="Upload"
          ></el-input> -->
            <div class="percentage" v-if="uploadNum > 0">
              <el-progress
                :text-inside="true"
                :stroke-width="20"
                :percentage="uploadNum"
                status="exception"
                color="linear-gradient(to right, #8F75FF , #D466FF)"
              />
              <div class="typing-container">
                <div class="typing-text">正在上传...</div>
                <div class="typing-text">正在预览报告...</div>
                <div class="typing-text">正在解析...</div>
              </div>
            </div>
            <el-upload
              v-else
              class="upload-demo"
              drag
              limit="1"
              :auto-upload="false"
              :before-upload="beforeUpload"
              :on-change="uploadFiles"
              :accept="acceptTypes"
              ref="uploadRef"
              :show-file-list="false"
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text assistant-upload-right">
                点击上传，或拖动文档到这里
              </div>
              <span class="assistant-upload-header-left"
                >支持{{ acceptTypes }}文件，文件大小不能超过30M</span
              >
            </el-upload>
          </div>
          <div class="chat-word">
            <div class="chat-word-item" v-for="item in wordList">
              <el-icon class="next" style="font-size: 20px"><Select /></el-icon>

              <div class="chat-word-item-top">
                <div class="pdf">
                  <img :src="item.url" />
                </div>
                <div>{{ item.name }}</div>
              </div>
              <div class="chat-word-item-bottom">{{ item.text }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import request from "@/utils/request";
import { useUserStore } from "@/store/user";
import { ElMessage, ElMessageBox } from "element-plus";
import debounce from "lodash/debounce";

const userStore = useUserStore();
const acceptTypes = ref(".doc,.docx,.pdf");
const token = userStore.token; // 假设你的token存储在用户状态中
const uploadRef = ref(null);
const router = useRouter();
const uploadNum = ref(0);
const isIng = ref(false);
const pageNum = ref(1);
const pageSize = ref(15);
const hasMore = ref(true);

import { Upload, ArrowLeft } from "@element-plus/icons-vue";
const dialogueList = ref([]);

const wordList = ref([
  {
    name: "支持文档提问",
    url: "/images/home/questions.png",
    text: "对文档提问，利用文章内容问答",
  },
  {
    name: "支持文档总结",
    url: "/images/home/summary.png",
    text: "提取文章核心要点，要求简明扼要",
  },
  {
    name: "支持文档翻译",
    url: "/images/home/translation.png",
    text: "选择文章中的内容翻译为英文",
  },
]);

// 删除会话
const handleDetailChat = (item) => {
  console.log(item);
  ElMessageBox.confirm("此操作将删除该对话, 是否继续?", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    // 用户点击确定
    const response = await request.delete(`/system/readfilelist/${item.id}`);
    if (response.code === 200) {
      console.log("操作成功");
      ElMessage.success("删除成功");

      getreadfilelist(1);
    } else {
      console.log(`操作失败: ${response.message || "未知错误"}`);
    }
  });
};

const toPage = (query) => {
  let typename = getFileType(query.title);

  router.push(
    `/knowledge/assistant/detail?filePath=${encodeURIComponent(
      query.filePath
    )}&modelId=${query.modelId}&title=${
      query.title
    }&type=${typename}&readFileListId=${query.id}${
      query.isnew ? "&isnew=true" : ""
    }`
  );
};

const load = debounce(() => {
  isIng.value = true;
  setTimeout(() => {
    isIng.value = false;
  }, 2000);
  getreadfilelist();
}, 1000);
const handleClick = () => {
  // 通过ref获取el-upload组件的内部input元素，并触发点击事件
  const input = document.querySelector(".el-upload input");
  if (input) input.click();
};
const beforeUpload = (file) => {
  // 检查文件类型和大小
  const isAcceptType =
    acceptTypes.value.indexOf(file.name.split(".").pop()) > -1;
  const isLt30M = file.size / 1024 / 1024 < 30;

  if (!isAcceptType) {
    ElMessage.error("只能上传.doc或.docx或.pdf格式的文件！");
  }
  if (!isLt30M) {
    ElMessage.error("文件大小不能超过 30MB!");
  }
  return isAcceptType && isLt30M;
};
const uploadOss = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  // 返回 post 请求的 promise，这样调用者就可以等待这个 promise
  return request
    .post("/api/file/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((response) => {
      // 假设 response.data 包含从服务器返回的 token
      return response;
    })
    .catch((error) => {
      // 返回错误信息，调用者可以通过 .catch() 来处理
      throw error;
    });
};

const uploadChat = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  // 返回 post 请求的 promise
  // 配置axios的拦截器，用于处理上传进度

  return axios
    .post(
      import.meta.env.VITE_MODEL_API_URL + "/doc_chat/upload_file",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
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
      return res.data.data;
    });
};
function getFileType(fileName) {
  // 找到文件名中最后一个'.'的位置
  const lastDotIndex = fileName.lastIndexOf(".");
  // 如果找到了'.'，并且这个'.'不是文件名的第一个字符，说明有扩展名
  if (lastDotIndex !== -1 && lastDotIndex !== 0) {
    // 返回从'.'后的所有字符，即扩展名
    return fileName.substring(lastDotIndex + 1);
  }
  // 如果没有找到扩展名，返回一个空字符串或者其他默认值
  return "";
}
const uploadFiles = async (files) => {
  try {
    // 使用 Promise.all 来并行处理两个上传函数
    const [chatResult, ossResult] = await Promise.all([
      uploadChat(files.raw),
      uploadOss(files.raw),
    ]);
    request
      .post("/system/readfilelist", {
        title: chatResult.name, //文件名
        modelId: chatResult.id, // 模型传递过来的ID
        filePath: ossResult.fileUrl, //oss文件路径
        type: getFileType(chatResult.name), //文件类型
      })
      .then((response) => {
        uploadNum.value = 0;
        getreadfilelist(1);
        toPage({
          title: chatResult.name, //文件名
          modelId: chatResult.id, // 模型传递过来的ID
          filePath: ossResult.fileUrl, //oss文件路径
          id: response.data.id,
          isnew: true,
        });
      })
      .catch((error) => {
        throw error;
      });
    if (uploadRef.value) {
      uploadRef.value.clearFiles();
    }
  } catch (error) {
    // 捕获并处理在上传过程中发生的任何错误
    console.error("Error during file uploads:", error);
  }
};

// 获取历史列表
const getreadfilelist = async (p) => {
  if (p == 1) {
    pageNum.value = 1;
    hasMore.value = true;
    dialogueList.value = [];
  }
  if (!hasMore.value) {
    return;
  }

  const response = await request.get(
    `/system/readfilelist/list?pageNum=${pageNum.value}&pageSize=${pageSize.value}`
  );
  if (response.code !== 200) {
  } else {
    console.log(response, "---p");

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
getreadfilelist();
const toDetail = (item) => {};
</script>

<style scoped lang="less">
.assistant {
  width: 100%;
  height: 100%;
  .more {
    width: 100%;
    line-height: 30px;
    font-size: 14px;
    text-align: center;
    color: #a8b0bc;
  }
  .assistant-header {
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

    .introduce {
      font-weight: 400;
      font-weight: 400;
      font-size: 14px;
      color: #a8b0bc;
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
  .assistant-dialogue-box {
    flex: 1;
    overflow: hidden;
  }
  .chat-dialogue-btn {
    width: 50px;
  }
  .assistant-dialogue-title {
    white-space: nowrap; /* 确保文本不换行 */
    overflow: hidden; /* 隐藏溢出的内容 */
    text-overflow: ellipsis; /* 使用省略号显示溢出的文本 */
  }
  .assistant-content {
    width: 100%;
    display: flex;
    .assistant-dialogue-history {
      overflow: auto;
      height: 500px;
    }
    .assistant-content-left {
      width: 21%;
      height: calc(100vh - 60px);
      padding: 24px;
      background: #e9ebf7;
      .assistant-content-left-tit {
        font-weight: bold;
        font-size: 24px;
        color: #272b33;
      }
      .assistant-build {
        width: 90%;
        height: 40px;
        line-height: 40px;

        background: linear-gradient(180deg, #409eff 0%, #4378ff 100%);
        border-radius: 20px 20px 20px 20px;
        text-align: center;
        font-weight: 400;
        font-size: 16px;
        color: #ffffff;
        margin-top: 20px;
        cursor: pointer;
      }
      .assistant-dialogue-history {
        margin-top: 20px;
        .assistant-dialogue-item {
          display: flex;
          justify-items: center;
          font-weight: 400;
          font-size: 14px;
          color: #272b33;
          line-height: 30px;
          margin-top: 10px;
          cursor: pointer;
          img {
            width: 20px;
            height: 20px;
            margin-right: 5px;
            margin-top: 5px;
          }
          span {
            font-weight: 400;
            font-size: 12px;
            color: #a8b0bc;
          }
          .chat-dialogue-btn {
            display: none;
          }
        }
        .assistant-dialogue-item:hover {
          .chat-dialogue-btn {
            display: block;
          }
        }
      }
    }
    .assistant-content-right {
      flex: 1;
      overflow: hidden;
      padding-top: 10vh;

      .assistant-content-right-box {
        margin: 0 auto;
        width: 992px;
      }

      .search-tips {
        font-weight: 400;
        font-size: 14px;
        color: #272b33;
        margin: 16px auto;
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
      .chat-word {
        display: flex;
        justify-content: space-between;
        margin-top: 48px;

        .chat-word-item {
          width: 298px;
          height: 112px;
          background: #ffffff;
          border-radius: 16px 16px 16px 16px;
          border: 1px solid #d3dae5;
          cursor: pointer;
          padding: 0 15px 0 28px;
          position: relative;
        }
        .chat-word-item-top {
          line-height: 48px;
          display: flex;
          align-items: center; /* 垂直居中 */
          font-weight: bold;
          margin-top: 15px;
          .pdf {
            img {
              width: 32px;
            }
            margin-right: 4px;
          }
        }
        .chat-word-item-bottom {
          padding-left: 22px;
          font-size: 14px;
          color: #a8b0bc;
        }
      }
    }
  }
  .next {
    width: 20px;
    height: 20px;
    margin-left: auto;
    color: #24b25357;
    position: absolute;
    right: 15px;
    top: 10px;
  }
  .assistant-upload {
    width: 100%;
    height: 351px;
    background: rgba(255, 255, 255, 0.4);
    border-radius: 8px 8px 8px 8px;
    border: 1px dashed #d3dae5;
    margin: 0 auto;

    .assistant-upload-header-left {
      width: 70px;
      margin: 0 16px;
      font-weight: 400;
      font-size: 14px;
      cursor: pointer;
      color: #a8b0bc;
      img {
        width: 48px;
      }
    }
    .assistant-upload-right {
      font-weight: bold;
      font-size: 16px;
      color: #272b33;
    }
    .introduce {
      font-weight: 400;
      font-size: 12px;
      color: #abb7cc;
      line-height: 14px;
    }
    .assistant-upload-header {
      width: 400px;
      height: 96px;
      border-radius: 0px 0px 0px 0px;
      padding: 24px;
      font-weight: 400;
      line-height: 30px;
      font-size: 20px;
      color: #272b33;
      display: flex;
      align-items: center;
      margin: 115px auto 0;
    }
  }
  .assistant-upload-input {
    width: 400px;
    background: #ffffff;
    border-radius: 4px 4px 4px 4px;
    border: 1px solid #d3dae5;
    margin: 0 auto;
    display: block;
  }
}
.percentage {
  margin: 180px auto;
  width: 70%;
  line-height: 30px;

  span {
    color: #fff;
  }
}
@keyframes fadeInOut {
  0% {
    opacity: 1;
  }
  33.333% {
    opacity: 0;
  }
  66.666% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}
.typing-container {
  margin-top: 20px;
  position: relative;
  text-align: center;
}
.typing-text {
  opacity: 0;
  left: 50%;
  margin-left: -80px;
  animation: fadeInOut 10s infinite; /* 5秒完成一个循环 */
  position: absolute;
}

/* 为每段文案设置不同的动画延迟 */
.typing-text:nth-child(1) {
  animation-delay: 0s;
}
.typing-text:nth-child(2) {
  animation-delay: 2.5s; /* 5s * 1/3 */
}
.typing-text:nth-child(3) {
  animation-delay: 5s; /* 5s * 2/3 */
}
</style>
<style lang="less">
.percentage {
  span {
    color: #fff !important;
  }
}
.el-upload-dragger {
  height: 351px;
}
.assistant-upload-input {
  .el-input__wrapper {
    box-shadow: none;
    width: 100%;
  }
  .el-input__wrapper.is-focus {
    box-shadow: none !important;
  }
  .el-input__wrapper:hover {
    box-shadow: none !important;
  }
}
.el-upload-dragger {
  padding-top: 100px !important;
}
</style>
