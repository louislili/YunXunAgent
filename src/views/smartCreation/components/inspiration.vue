<template>
  <div>
    <el-dialog
      v-model="dialogVisible"
      width="60%"
      @open="handleOpen"
      @close="handleClose"
    >
      <div class="dialog-container">
        <div class="dialog-container-left">
          <div
            :class="[
              'dialog-container-left-title',
              templateId === item.id ? 'active-title' : '',
            ]"
            v-for="item in category"
            @click="getTemplate(item.id)"
          >
            {{ item.name }}
          </div>
        </div>
        <div class="dialog-container-center">
          <div
            v-for="item in templateList"
            :class="[
              'dialog-container-center-title',
              activeTemplate.id === item.id ? 'active-title' : '',
            ]"
            @click="handleSetContent(item)"
          >
            {{ item.title }}
          </div>
          <el-empty description="没有更多数据"  v-if="templateList.length === 0"/>
        </div>
        <div class="dialog-container-right" >
          <div class="dialog-container-right-content" v-if="activeTemplate">
            <div>
              <p>{{ activeTemplate.template_content }}</p>
              <el-button type="primary" @click="handleTemplate(activeTemplate.template_content)" class="btn"
                >应用模板</el-button
              >
            </div>
          </div>
          <div class="dialog-container-right-content" v-if="activeTemplate">
            <div>
              <p>{{ activeTemplate.sample }}</p>
              <el-button type="primary" @click="handleTemplate(activeTemplate.sample)" class="btn"
                >应用模板</el-button
              >
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
    <el-button @click="handleVisble">灵感大全</el-button>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";
import { useUserStore } from "@/store/user";
const props = defineProps({
  changeSlot: Function,

});
const userStore = useUserStore();
const token = userStore.token; // 假设你的token存储在用户状态中
const category = ref([]);
const templateList = ref([]);
const dialogVisible = ref(false);
const activeTemplate = ref(null);
const templateId = ref(null);
function handleOpen() {
  // 弹窗打开时的逻辑
}
const handleTemplate = (val)=>{
  dialogVisible.value = false;

  props.changeSlot(val)

}
const handleVisble = () => {
  dialogVisible.value = true;
};
function handleClose() {
  // 弹窗关闭时的逻辑
}
const handleSetContent = (data) => {
  activeTemplate.value = data;
};
const getCategory = (val) => {
  axios
    .post(
      import.meta.env.VITE_MODEL_API_URL + "/writing_chat/list_category_info",
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    )
    .then((res) => {
      console.log(res, "----");
      if (res.data.code == 200) {
        category.value = res.data.data;
        templateId.value = res.data.data[0].id;
        getTemplate(res.data.data[0].id)
      }
    });
};
const getTemplate = (id) => {
  templateId.value = id;

  axios
    .post(
      import.meta.env.VITE_MODEL_API_URL +
        "/writing_chat/list_template_by_category?category_id=" +
        id,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    )
    .then((res) => {
      console.log(res, "----");
      if (res.data.code == 200) {
        templateList.value = res.data.data;
        activeTemplate.value = res.data.data[0];
      }
    });
};
getCategory();
</script>

<style scoped>
.dialog-container {
  display: flex;
  gap: 20px;
  height: 400px;
  .dialog-container-left {
    width: 200px;
    overflow-y: scroll;

    .dialog-container-left-title {
      padding: 10px 20px;
      color: #333;
      font-size: 14px;
      cursor: pointer;
      margin-bottom: 5px;
    }
    .active-title {
      background-color: #f7f7f7;
    }
  }
  .dialog-container-center {
    width: 200px;
    padding: 0 20px;
    overflow-y: scroll;
    .dialog-container-center-title {
      padding: 10px 20px;
      color: #333;
      font-size: 14px;
      cursor: pointer;
    }
    .active-title {
      background-color: #e6f7fa;
    }
  }
  .dialog-container-right {
    flex: 1;
    overflow-y: scroll;

    .dialog-container-right-content {
      width: 100%;
      overflow-y: auto;
      white-space: pre-wrap;
      padding: 15px;
      padding-bottom: 60px;
      background-color: #fafafa;
      border-radius: 5px;
      line-height: 20px;
      color: #333;
      font-weight: 500;
      font-size: 12px;
      position: relative;
      margin-bottom: 20px;
      .btn {
        position: absolute;
        right: 10px;
        bottom: 10px;
      }
    }
  }
}

.menu-container {
  width: 200px;
  border-right: 1px solid #e6e6e6;
}

.content-container {
  flex: 1;
  padding: 20px;
}
</style>
