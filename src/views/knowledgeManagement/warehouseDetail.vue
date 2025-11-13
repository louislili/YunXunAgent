<template>
  <div class="warehouseDetail">
    <div class="chat-header">
      <div class="page-back" @click="toBack">
        <el-icon><ArrowLeft /></el-icon>返回
      </div>
      <div>
        <div>行业知识库</div>
        <div class="introduce">管理你的企业知识，业务知识</div>
      </div>
    </div>
    <div class="warehouse-content">
      <div class="warehouse-table">
        <div class="warehouse-title">
          <div class="warehouse-title-left">{{ zhikuName }}</div>
          <div class="system-btn" @click="handleClick">
            <div>
              <el-icon><Upload /></el-icon>
              <span>上传文件</span>
            </div>
          </div>
        </div>
        <el-input
          class="warehouse-search-input"
          placeholder="请输入文件名称"
          :suffix-icon="Search"
        ></el-input>
        <el-table :data="data" style="width: 100%">
          <el-table-column label="文件名称" prop="name">
            <template #default="scope">
              <el-tooltip
                class="box-item"
                effect="dark"
                :content="scope.row.name"
                placement="top"
              >
                <div class="warehouse-file-name">{{ scope.row.name }}</div>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="文件ID" prop="id" />
          <el-table-column label="文件大小">
            <template #default="scope">
              <div>{{ formatBytes(scope.row.length) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="字符数" prop="word_num" />
          <el-table-column label="操作">
            <template #default="scope">
              <!-- <el-button
                size="small"
                @click="handleEdit(scope.row)"
              >
                查看
              </el-button> -->
              <el-button
                size="small"
                type="danger"
                @click="handleDelete(scope.row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- <dynamic-table
          :columns="columns"
          :data="data"
          :actions="actions"
          :total="data.length"
          :pageSize="10"
        /> -->
      </div>
    </div>
    <el-upload
      style="display: none"
      drag
      limit="1"
      :auto-upload="false"
      :before-upload="beforeUpload"
      :on-change="uploadChat"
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
</template>

<script setup>
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { Search, ArrowLeft, Upload } from "@element-plus/icons-vue";
import axios from "axios";
import { ElMessage, ElLoading, ElMessageBox } from "element-plus";
import { useUserStore } from "@/store/user";

import DynamicTable from "@/components/DynamicTable.vue";
const userStore = useUserStore();
const token = userStore.token; // 假设你的token存储在用户状态中
const acceptTypes = ref(".doc,.docx,.pdf,.xlsl");
const route = useRoute();

const router = useRouter();
const propertyName = ref();
const uploadNum = ref(0);
const uploadRef = ref(null);
const zhikuName = ref("");
zhikuName.value = route.query.name;
// 模拟的列配置
const columns = ref([
  {
    prop: "name",
    label: "文件名称",
    sortable: true,
  },
  {
    prop: "id",
    label: "文件ID",
    sortable: true,
  },
  {
    prop: "length",
    label: "文件大小",
    sortable: true,
  },
  {
    prop: "word_num",
    label: "字符数",
    sortable: true,
  },
  // {
  //   prop: "fileType",
  //   label: "文件格式",
  // },
  // {
  //   prop: "uploadTime",
  //   label: "上传时间",
  // },
  // {
  //   prop: "status",
  //   label: "状态",
  // },
]);
const handleClick = () => {
  // 通过ref获取el-upload组件的内部input元素，并触发点击事件
  const input = document.querySelector(".el-upload input");
  if (input) input.click();
};
const beforeUpload = (file) => {
  console.log(file, "---file");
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
const uploadChat = async (file) => {
  const formData = new FormData();

  formData.append("file", file.raw);
  // 返回 post 请求的 promise
  // 配置axios的拦截器，用于处理上传进度
  let loading = ElLoading.service({
    lock: true,
    text: `文件正在上传中，请等待...`,
    background: "rgba(0, 0, 0, 0.7)",
  });
  return axios
    .post(
      import.meta.env.VITE_MODEL_API_URL +
        "/kb_chat/upload_file_to_kb_zhipu?knowledge_id=" +
        route.query.knowledge,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    )
    .then((res) => {
      loading.close();
      ElMessage.success("上传成功");
      getzhiku();

      if (uploadRef.value) {
        console.log(uploadRef.value, "----uploadRef.value");

        uploadRef.value.clearFiles();
      }
    })
    .catch((err) => {
      getzhiku();

      if (uploadRef.value) {
        uploadRef.value.clearFiles();
      }
    });
};
// 操作列配置，每个操作是一个对象，包含按钮类型、标签和处理函数
const actions = ref([
  {
    type: "primary",
    label: "编辑",
    handler: (row) => {
      console.log("编辑的行数据：", row);
      // 这里可以添加编辑的逻辑
    },
  },
  {
    type: "primary",
    label: "删除",
    size: "small",
    handler: (row) => {
      console.log("删除的行数据：", row);
      // 这里可以添加删除的逻辑
    },
  },
]);
const data = ref([]);
const toBack = () => {
  router.back();
};
const getzhiku = () => {
  axios
    .post(
      import.meta.env.VITE_MODEL_API_URL +
        "/kb_chat/list_kb_file_zhipu?knowledge_id=" +
        route.query.knowledge+"&page=1&size=100",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
    .then((res) => {
      data.value = res.data.data.list;
    });
};
getzhiku();

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

const handleEdit = async (item) => {
  const response = await axios.post(
    import.meta.env.VITE_MODEL_API_URL +
      `/kb_chat/get_kb_file_info_zhipu?document_id=${item.id}`
  );
  if (response.data.code == 200) {
    console.log(response.data, "---response.data");
  }
};
const handleDelete = (item) => {
  ElMessageBox.confirm("此操作将删除该知识库, 是否继续?", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    // 用户点击确定
    const response = await axios.post(
      import.meta.env.VITE_MODEL_API_URL +
        `/kb_chat/delete_kb_file_zhipu?document_id=${item.id}`
    );
    if (response.data.code == 200) {
      ElMessage.success("删除成功");
      getzhiku();
    }
  });
};
</script>

<style scoped lang="less">
.warehouseDetail {
  .warehouse-file-name {
    font-size: 14px;
    overflow: hidden; /* 确保超出容器的内容被裁剪 */
    white-space: nowrap; /* 确保文本在一行内显示 */
    text-overflow: ellipsis; /* 超出部分显示省略号 */
    cursor: pointer;
  }
  .chat-header {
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
  .warehouse-content {
    padding: 24px;
    .warehouse-table {
      background: #ffffff;
      width: 100%;
      min-height: 200px;
      border-radius: 10px;
      padding: 24px;
      .warehouse-title {
        display: flex;
        justify-items: center;
        align-items: center;
        margin-bottom: 24px;
        .warehouse-title-left {
          font-weight: bold;
          font-size: 18px;
          color: #272b33;
        }
        .system-btn {
          width: 104px;
          height: 32px;
          background: #021f51;
          border-radius: 4px 4px 4px 4px;
          color: #ffffff;
          font-size: 14px;
          display: flex;
          justify-items: center;
          align-items: center;
          margin-left: auto;
          cursor: pointer;
          div {
            flex: 1;
            text-align: center;
            span {
              margin-left: 5px;
            }
          }
        }
      }
      .warehouse-search-input {
        width: 353px;
        margin-bottom: 16px;
      }
    }
  }
}
</style>
