<template>
  <div class="dynamic-table">
    
  <el-table
    :data="pagedData"
    style="width: 100%"
    
    @sort-change="handleSortChange"
  >
    <!-- 列配置 -->
    <el-table-column
      v-for="column in columns"
      :key="column.prop"
      :prop="column.prop"
      :label="column.label"
      :width="column.width"
      align="center"
    >
    </el-table-column>
    <!-- 操作列 -->
    <el-table-column v-if="hasActions" label="操作" align="center">
      <template #default>
        <!-- 根据配置渲染操作按钮 -->
        <el-button
          v-for="action in actions"
          :key="action.label"
          :type="action.type"
          size="small"
          link
          @click="action.handler(row)"
        >
          {{ action.label }}
        </el-button>
      </template>
    </el-table-column>
  </el-table>
  </div>
  <div class="dynamic-pagination">
    <el-pagination
    layout="total,prev, pager, next,jumper"
    :total="total"
    :page-sizes="[100, 200, 300, 400]"
    background
    :page-size="pageSize"
    :current-page="currentPage"
    @current-change="handlePageChange"
    @size-change="handleSizeChange"
  >
  </el-pagination>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

const props = defineProps({
  columns: Array, // 列配置
  data: Array, // 表格数据
  actions: Array, // 操作列配置
  pageSize: {
    type: Number,
    default: 10,
  },
  total: {
    type: Number,
    default: 0,
  },
});

const currentPage = ref(1);
const hasActions = computed(() => props.actions && props.actions.length > 0);

const pagedData = computed(() => {
  const start = (currentPage.value - 1) * props.pageSize;
  const end = start + props.pageSize;
  return props.data.slice(start, end);
});

function handlePageChange(newPage) {
  currentPage.value = newPage;
}

function handleSortChange(sort) {
  // 处理排序逻辑
  console.log(sort);
}
const handleSizeChange = (val) => {
  console.log(`${val} items per page`);
};

// 这里可以添加操作事件的实现，例如 editAction 和 deleteAction
</script>
<style lang="less">
  .dynamic-pagination{
    padding: 30px;
    display: flex;
    justify-content: center;
}
.dynamic-table .el-table__header {
  background-color: #E6EDFA;
}
.custom-table-header .el-table__header {
  background-color: #E6EDFA;
}

.dynamic-table{
  .el-table{
    --el-table-border-color:#E6EDFA;
    --el-table-header-bg-color:#E6EDFA;
  }

}

</style>