<template>
  <div class="system-settings">
    <div class="system-tit">
      系统设置<el-icon color="#8c509a"><QuestionFilled /></el-icon>
    </div>
    <div class="system-content">
      <div class="system-table">
        <div class="system-title"></div>
        
        <div class="mb16">
          <!-- 
          <el-button type="primary">
            <span>批量操作</span>
              <el-icon><Upload /></el-icon>
          </el-button>
          -->
           <el-button type="primary" @click="addAccount">
              <el-icon><Plus /></el-icon>
            <span>新增账号</span>
          </el-button>
        </div>

        <div class="">
          <el-table
            :data="accounts"
            style="width: 100%"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="55"></el-table-column>
            <el-table-column
              prop="userName"
              label="账户名称"
              sortable
            ></el-table-column>
            <el-table-column
              prop="nickName"
              label="账号"
              sortable
            ></el-table-column>
            <el-table-column label="状态">
              <template #default="{ row }">
                <el-switch
                  v-model="row.status"
                  @change="toggleStatus(row)"
                ></el-switch>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180">
              <template #default="{ row }">
                <!-- <el-button
                  type="primary"
                  size="small"
                  link
                  @click="editAccount(row)"
                  >编辑</el-button
                > -->
                <el-button
                  size="small"
                  type="danger"
                  link
                  @click="openDialog(row)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
          <div class="dynamic-pagination">
            <el-pagination
              @current-change="handlePageChange"
              :current-page="currentPage"
              :page-size="10"
              background
              layout="total,prev, pager, next,jumper"
              :total="totalAccounts"
            >
            </el-pagination>
          </div>
        </div>
      </div>
    </div>
    <!-- 添加账号 -->
    <el-dialog
      v-model="dialogVisible"
      title="添加账号"
      width="482"
      class="add-account"
    >
      <el-form
        :model="form"
        @submit.native.prevent="submitForm"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item label="名称" prop="nickName">
          <el-input v-model="form.nickName"></el-input>
        </el-form-item>
        <el-form-item label="账号" prop="userName">
          <el-input v-model="form.userName"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input type="password" v-model="form.password"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      class="delete-dialog"
      v-model="visible"
      title="删除确认"
      width="500px"
      :before-close="handleClose"
    >
      <span>确定要删除这个账号吗？</span>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCancel">取 消</el-button>
          <el-button type="primary" @click="handleConfirm">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { QuestionFilled, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElForm } from 'element-plus'
import request from '@/utils/request'
const dialogVisible = ref(false)
const visible = ref(false)

interface AssistantFormType {
  validate: () => Promise<boolean>;
}
const formRef = ref<InstanceType<typeof ElForm>>()
const form = ref({
  nickName: '',
  userName: '',
  password: '',
})
const userInfo = ref(null)
const rules = ref({
  nickName: [
    {
      required: true,
      message: '请输入昵称',
      trigger: 'change',
    },
  ],
  userName: [
    {
      required: true,
      message: '请输入账号',
      trigger: 'change',
    },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 5, message: '密码长度不能少于5位', trigger: 'blur' },
  ],
})
const accounts = ref([])

function openDialog(row: any) {
  console.log('删除操作', row.userId)
  visible.value = true
  userInfo.value = row.userId
}

function handleClose() {
  visible.value = false
}

function handleCancel() {
  visible.value = false
}

async function handleConfirm() {
  console.log('删除操作')
  const response: any = await request.delete(`/system/user/${userInfo.value}`)
  if (response.code !== 200) {
  }
  else {
    ElMessage.success('删除成功')
    visible.value = false
    getUsers()
  }
}
function addAccount() {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  dialogVisible.value = true
}
async function submitForm() {
  console.log('Form submitted:', form.value)
  // 这里可以添加提交表单的逻辑
  if (formRef.value) {
    // 触发表单验证
    const isFormValid = await formRef.value.validate()
    if (!isFormValid) {
      ElMessage.error('表单验证失败，请检查输入')
      return
    }
    const response: any = await request.post('/system/user', {
      ...form.value,
    })
    if (response.code !== 200) {
    }
    else {
      ElMessage.success('创建成功')

      dialogVisible.value = false

      getUsers()
    }
  }
}
async function getUsers() {
  const response: any = await request.get(
    '/system/user/list?pageSize=10&pageNum=1'
  )
  if (response.code !== 200) {
  }
  else {
    accounts.value = response.rows
  }
}

// 当前页码
const currentPage = ref(1)

// 总账户数
const totalAccounts = computed(() => accounts.value.length)

// 选中的账户
const selectedAccounts = ref([])

const handleSelectionChange = (val: any) => {
  selectedAccounts.value = val
}

// 切换状态
const toggleStatus = (row: any) => {
  // 根据row.id或row.account更新状态
  console.log(`切换状态：${row.name} - ${row.status}`)
}

// 编辑账户
const editAccount = (row: any) => {
  console.log(`编辑账户：${row.name}`)
}

// 删除账户
const deleteAccount = (row: any) => {}

// 分页变化
const handlePageChange = (newPage: any) => {
  currentPage.value = newPage
  // 这里可以添加分页逻辑，例如更改currentPage.value或请求新数据
}

// 查询参数绑定的数据
const queryParams = ref({
  accountName: '',
  loginAccount: '',
  role: '',
})

// 搜索方法
function handleSearch() {
  // 根据queryParams中的查询条件进行搜索的逻辑
  console.log('搜索条件：', queryParams.value)
  // 执行搜索操作...
}

// 重置方法
function handleReset() {
  // 重置查询参数
  queryParams.value = {
    accountName: '',
    loginAccount: '',
    role: '',
  }
  // 如果需要，可以在这里重置表单的校验
}
onMounted(async () => {
  getUsers()
})
</script>

<style scoped lang="less">
.system-settings {
  width: 100%;
  height: 100%;
  padding: 24px;
  .add-account {
    height: 500px;
  }
  .system-tit {
    font-size: 20px;
    color: #272b33;
    display: flex;
    justify-items: center;
    align-items: center;
  }

  .system-content {
    margin-top: 28px;
    .system-table {
      background: #ffffff;
      width: 100%;
      min-height: 200px;
      border-radius: 10px;
      padding: 24px;
      .system-title {
        display: flex;
        justify-items: center;
        align-items: center;
        margin-bottom: 24px;
        .system-title-left {
          font-weight: bold;
          font-size: 18px;
          color: #6624bc;
        }
        .system-title-right {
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
          div {
            flex: 1;
            text-align: center;
            span {
              margin-left: 5px;
            }
          }
        }
      }
      .system-search-input {
        width: 353px;
        margin-bottom: 16px;
      }
    }
    .search-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .search-form {
      display: flex;
      align-items: center;
    }

    /* 确保按钮始终靠右 */
    .search-form > .el-form-item:last-child {
      margin-left: auto;
    }
  }
}
.add-account {
  overflow: hidden;
  height: 500px;
}
.dialog-footer {
  float: right;
}
</style>
<style lang="less">
.system-settings {
  .add-account {
    height: 260px;
  }
}
.system-table {
  .el-table {
    --el-table-border-color: #F2F7F9;
    --el-table-header-bg-color: #F2F7F9;
  }
}
</style>
<style lang="less">
.delete-dialog {
  height: 150px;
}
</style>
