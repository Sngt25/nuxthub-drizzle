<script setup lang="ts">
interface Todo {
  id: number
  title: string
  completed: boolean
  createdAt: string
}

const toast = useToast()

// State
const todos = ref<Todo[]>([])
const loading = ref(false)
const newTodoTitle = ref('')
const isAddingTodo = ref(false)

// Fetch todos
async function fetchTodos() {
  loading.value = true
  try {
    const data = await $fetch<Todo[]>('/api/todos')
    todos.value = data
  } catch (error) {
    toast.add({
      title: 'Error fetching todos',
      description: error instanceof Error ? eprror.message : 'Unknown error',
      color: 'error',
      icon: 'i-lucide-circle-x'
    })
  } finally {
    loading.value = false
  }
}

// Add todo
async function addTodo() {
  if (!newTodoTitle.value.trim()) return

  isAddingTodo.value = true
  try {
    const todo = await $fetch<Todo>('/api/todos', {
      method: 'POST',
      body: { title: newTodoTitle.value }
    })
    todos.value.unshift(todo)
    newTodoTitle.value = ''
    toast.add({
      title: 'Todo created',
      color: 'success',
      icon: 'i-lucide-circle-check'
    })
  } catch (error) {
    toast.add({
      title: 'Error creating todo',
      description: error instanceof Error ? error.message : 'Unknown error',
      color: 'error',
      icon: 'i-lucide-circle-x'
    })
  } finally {
    isAddingTodo.value = false
  }
}

// Toggle todo completion
async function toggleTodo(todo: Todo) {
  try {
    const updated = await $fetch<Todo>(`/api/todos/${todo.id}`, {
      method: 'PATCH',
      body: { completed: !todo.completed }
    })
    const index = todos.value.findIndex((t) => t.id === todo.id)
    if (index !== -1) {
      todos.value[index] = updated
    }
  } catch (error) {
    toast.add({
      title: 'Error updating todo',
      description: error instanceof Error ? error.message : 'Unknown error',
      color: 'error',
      icon: 'i-lucide-circle-x'
    })
  }
}

// Delete todo
async function deleteTodo(id: number) {
  try {
    await $fetch(`/api/todos/${id}`, {
      method: 'DELETE'
    })
    todos.value = todos.value.filter((t) => t.id !== id)
    toast.add({
      title: 'Todo deleted',
      color: 'success',
      icon: 'i-lucide-circle-check'
    })
  } catch (error) {
    toast.add({
      title: 'Error deleting todo',
      description: error instanceof Error ? error.message : 'Unknown error',
      color: 'error',
      icon: 'i-lucide-circle-x'
    })
  }
}

// Format date
function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

// Load todos on mount
onMounted(() => {
  fetchTodos()
})
</script>

<template>
  <div class="min-h-screen bg-default p-4 sm:p-8">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-highlighted mb-2">Todo Manager</h1>
        <p class="text-muted">Simple CRUD application with Drizzle ORM</p>
      </div>

      <!-- Add Todo Form -->
      <UCard class="mb-6">
        <form class="flex gap-2" @submit.prevent="addTodo">
          <UInput
            v-model="newTodoTitle"
            placeholder="What needs to be done?"
            class="flex-1"
            size="lg"
            :disabled="isAddingTodo"
          />
          <UButton
            type="submit"
            size="lg"
            icon="i-lucide-plus"
            :loading="isAddingTodo"
            :disabled="!newTodoTitle.trim()"
          >
            Add Todo
          </UButton>
        </form>
      </UCard>

      <!-- Todos List -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-highlighted">
              Tasks ({{ todos.length }})
            </h2>
            <UButton
              color="neutral"
              variant="ghost"
              icon="i-lucide-refresh-cw"
              size="sm"
              :loading="loading"
              @click="fetchTodos"
            >
              Refresh
            </UButton>
          </div>
        </template>

        <div v-if="loading && todos.length === 0" class="py-12 text-center">
          <div class="text-muted">Loading todos...</div>
        </div>

        <div v-else-if="todos.length === 0" class="py-12 text-center">
          <UIcon
            name="i-lucide-clipboard-list"
            class="w-12 h-12 mx-auto mb-4 text-muted"
          />
          <p class="text-muted">No todos yet. Create one to get started!</p>
        </div>

        <div v-else class="divide-y divide-accented">
          <div
            v-for="todo in todos"
            :key="todo.id"
            class="flex items-center gap-4 py-4 hover:bg-elevated/50 transition-colors px-2 rounded"
          >
            <UCheckbox
              :model-value="todo.completed"
              @update:model-value="toggleTodo(todo)"
            />

            <div class="flex-1 min-w-0">
              <p
                class="text-sm font-medium"
                :class="
                  todo.completed
                    ? 'line-through text-muted'
                    : 'text-highlighted'
                "
              >
                {{ todo.title }}
              </p>
              <p class="text-xs text-muted mt-1">
                {{ formatDate(todo.createdAt) }}
              </p>
            </div>

            <UBadge
              :color="todo.completed ? 'success' : 'neutral'"
              variant="subtle"
              size="sm"
            >
              {{ todo.completed ? 'Done' : 'Pending' }}
            </UBadge>

            <UButton
              color="error"
              variant="ghost"
              icon="i-lucide-trash-2"
              size="sm"
              @click="deleteTodo(todo.id)"
            />
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
