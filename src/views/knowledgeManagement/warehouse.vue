<template>
  <div class="warehouse">
    <div class="chat-header">
      <div>
        <div>行业知识库</div>
      </div>

      <!-- 创建 -->
      <div class="create-btn" @click="createZhiku">
        <el-icon><Plus /></el-icon> <span>添加知识库</span>
      </div>
    </div>

    <div class="warehouse-content">
      <template v-if="zhikuData.length">
        <div class="warehouse-item">
          <div class="warehouse-item-list">
            <el-row :gutter="20">
              <el-col :span="6" v-for="(item, index) in zhikuData" :key="index">
                <div
                  class="warehouse-item-list-item"
                  @click="
                    () =>
                      router.push(
                        '/knowledge/warehouse/detail?knowledge=' + item.id +'&name=' + item.name
                      )
                  "
                >
                  <div class="warehouse-item-title">
                    <img
                      class="warehouse-item-title-img"
                      @click.stop="handleEdit(item)"
                      src="/images/home/edit.png"
                      alt=""
                    />
                    <img
                      class="warehouse-item-title-img"
                      src="/images/home/del.png"
                      alt=""
                      @click.stop="handleDetail(item)"
                    />
                  </div>
                  <div class="warehouse-item-img">
                    <img src="/images/home/1720146801433.png" alt="" />
                    <div class="warehouse-item-img-total">
                      {{ item.document_size }}
                    </div>
                  </div>
                  <div class="arehouse-item-bottom">
                    <span>{{ item.name }}</span>
                    <el-icon><ArrowRight /></el-icon>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </template>
      <div v-else class="no-data">
        <img src="/images/nodata.png" alt="" />
        <div>暂无数据~</div>
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      :title="form.id ? '编辑知识库' : '新增知识库'"
      width="482"
      class="add-account"
    >
      <el-form
        :model="form"
        @submit.native.prevent="submitForm"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item label="知识库名称" prop="new_knowledge_name">
          <el-input v-model="form.new_knowledge_name"></el-input>
        </el-form-item>
        <el-form-item label="知识库描述" prop="new_knowledge_description">
          <el-input
            v-model="form.new_knowledge_description"
            type="textarea"
            maxlength="200"
          ></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import request from "@/utils/request";
import axios from "axios";
import { useUserStore } from "@/store/user";
import { ElMessage, ElMessageBox } from "element-plus";
const formRef = ref(null);

const userStore = useUserStore();
const token = userStore.token; // 假设你的token存储在用户状态中
const router = useRouter();
const zhikuData = ref([]);
const dialogVisible = ref(false);
const knowledgeId = ref("");
const form = ref({
  id: "",
  new_knowledge_name: "",
  new_knowledge_description: "",
}); // 获取知识库
const rules = ref({
  new_knowledge_name: [
    {
      required: true,
      message: "请输入知识库名称",
      trigger: "change",
    },
  ],
  new_knowledge_description: [
    {
      required: true,
      message: "请输入知识库描述",
      trigger: "change",
    },
  ],
});
const getzhiku = () => {
  axios
    .post(
      import.meta.env.VITE_MODEL_API_URL +
        "/kb_chat/list_kb_zhipu?page=1&size=1000",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
    .then((res) => {
      zhikuData.value = res.data.data.list;
      console.log(zhikuData.value, "---zhikuData.value");
    });
};
const handleEdit = (item) => {
  dialogVisible.value = true;

  const { id, name, description } = item;
  form.value = {
    knowledge_id: id,
    new_knowledge_name: name,
    new_knowledge_description: description,
  };
};
// 创建知识库
const createZhiku = () => {
  dialogVisible.value = true;

  const { new_knowledge_name, new_knowledge_description } = form.value;
};
async function submitForm() {
  console.log("Form submitted:", form.value);
  // 这里可以添加提交表单的逻辑
  if (formRef.value) {
    // 触发表单验证
    const isFormValid = await formRef.value.validate();
    if (!isFormValid) {
      ElMessage.error("表单验证失败，请检查输入");
      return;
    }
    const { knowledge_id, new_knowledge_name, new_knowledge_description } =
      form.value;
    console.log(knowledge_id, "----knowledge_id", typeof knowledge_id);
    const response = await axios.post(
      import.meta.env.VITE_MODEL_API_URL +
        (knowledge_id != undefined
          ? `/kb_chat/edit_kb_zhipu?knowledge_id=${knowledge_id}&new_knowledge_name=${new_knowledge_name}&new_knowledge_description=${new_knowledge_description}`
          : `/kb_chat/create_kb_zhipu?kb_name=${new_knowledge_name}&kb_description=${new_knowledge_description}`)
    );
    if (response.data.code == 200) {
      ElMessage.success("操作成功");
      dialogVisible.value = false;
      formRef.value.resetFields();

      getzhiku();
    }
  }
}
const handleDetail = (item) => {
  ElMessageBox.confirm("此操作将删除该知识库, 是否继续?", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    // 用户点击确定
    const response = await axios.post(
      import.meta.env.VITE_MODEL_API_URL +
        `/kb_chat/delete_kb_zhipu?knowledge_id=${item.id}`
    );
    if (response.data.code == 200) {
      ElMessage.success("删除成功");
      getzhiku();
    }
  });
};
onMounted(() => {
  // 当 DOM 渲染完成后，jsonForm 将不再是 null
  getzhiku();
});
// function getKbList(){
//   request.get("/system/KbList/list").then((response: any) => {
//     if (response.code !== 200) {
//             } else {
//               data.value = response.rows;

//             }
//   });
// }
</script>

<style scoped lang="less">
.warehouse {
  width: 100%;
  height: 100%;
  .chat-header {
    width: 100%;
    height: 96px;
    border-radius: 0px 0px 0px 0px;
    border: 1px solid #d3dae5;
    padding: 24px;
    font-weight: bold;
    line-height: 30px;
    font-size: 18px;
    color: #272b33;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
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
    padding: 0 24px;
    .warehouse-item {
      position: relative;
      .warehouse-item-list {
        // display: flex;
        // flex-wrap: wrap;
        .warehouse-item-list-item {
          width: 100%;
          background: #ffffff;
          box-shadow: 0px 2px 12px 0px rgba(2, 31, 81, 0.1);
          border-radius: 16px 16px 16px 16px;
          border: 1px solid #d3dae5;
          padding: 16px;
          margin-bottom: 32px;
          margin-right: 24px;
          position: relative;
          box-sizing: border-box;
          cursor: pointer;
          .warehouse-item-img {
            width: 100%;
            position: relative;
            img {
              width: 100%;
            }
            .warehouse-item-img-total {
              width: 38px;
              height: 20px;
              background: rgba(39, 43, 51, 0.8);
              border-radius: 16px 16px 16px 16px;
              text-align: center;
              font-size: 12px;
              color: #ffffff;
              line-height: 20px;
              position: absolute;
              right: 8px;
              bottom: 8px;
            }
          }
          .arehouse-item-bottom {
            font-weight: bold;
            font-size: 15px;
            color: #272b33;
            line-height: 40px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            justify-items: center;
          }
        }
      }
    }
    .warehouse-item-title {
      display: none;
      justify-content: space-between;
      position: absolute;
      top: 20px;
      width: 100%;
      left: 0;
      padding: 0 20px;
      z-index: 1;
      .warehouse-item-title-img {
        cursor: pointer;
        width: 20px;
      }
      span {
        font-weight: bold;
        font-size: 18px;
        color: #000000;
      }
    }
    .warehouse-item-list-item:hover {
      .warehouse-item-title {
        display: flex;
      }
    }
  }

  .dialog-footer {
    float: right;
  }
}
.create-btn {
  width: 108px;
  height: 32px;
  border-radius: 4px 4px 4px 4px;
  border: 1px solid #021f51;
  text-align: center;
  right: 0;
  float: right;
  font-size: 14px;
  font-weight: 400;
  line-height: 32px;
  color: #021f51;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  span {
    margin-left: 5px;
  }
}
</style>
<style lang="less">
.warehouse {
  .add-account {
    height: 230px;
  }
}
</style>
