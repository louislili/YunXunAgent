<template>
  <div class="parsing-upload">
    <!-- 上传 -->
    <div class="assistant-upload">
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

const props = defineProps({
  categoryId: String,
  getUpload: Function
});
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
      import.meta.env.VITE_MODEL_API_URL +
        "/doc_parsing_chat/upload_doc_parsing?category_id="+props.categoryId,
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
    console.log(chatResult, "----a-chatResult", ossResult);

    request
      .post("/system/parsefilelist", {
        title: chatResult.name, //文件名
        modelId: chatResult.id, // 模型传递过来的ID
        filePath: ossResult.fileUrl, //oss文件路径
        type: getFileType(chatResult.name), //文件类型
      })
      .then((response) => {
        uploadNum.value = 0;
        getreadfilelist(1);
        props.getUpload(ossResult.fileUrl,getFileType(chatResult.name),chatResult.id,chatResult.name)
        // toPage({
        //   title: chatResult.name, //文件名
        //   modelId: chatResult.id, // 模型传递过来的ID
        //   filePath: ossResult.fileUrl, //oss文件路径
        //   id: response.data.id,
        //   isnew: true,
        // });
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
.assistant-upload {
  width: 100%;
  height: 351px;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 8px 8px 8px 8px;
  border: 1px dashed #d3dae5;
  margin: 0 auto;
.percentage{
  width: 90%;
  margin: 0 auto;
  margin-top: 150px;

}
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
