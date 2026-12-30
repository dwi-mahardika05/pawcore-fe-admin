<script setup lang="ts">
import { tr } from '@/i18n'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import { login } from '@/lib/auth'

const router = useRouter()
const route = useRoute()
const email = ref('')
const password = ref('')
const busy = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  busy.value = true
  try {
    const t = await login(email.value.trim(), password.value)
    if (t.must_change_password) return await router.replace('/change-password')
    const next = typeof route.query.next === 'string' && route.query.next.startsWith('/') ? route.query.next : '/'
    await router.replace(next)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <AuthLayout>
    <div class="flex w-full flex-1 flex-col lg:w-1/2">
      <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <h1 class="mb-2 text-title-md font-semibold text-gray-800 dark:text-white/90">{{ tr('login.text.t232') }}</h1>
        <p class="mb-6 text-sm text-gray-500 dark:text-gray-400">{{ tr('login.text.t233') }}</p>
        <form class="space-y-5" @submit.prevent="submit">
          <div>
            <label class="cms-label" for="email">Email</label>
            <input id="email" v-model="email" type="email" autocomplete="username" required class="cms-input" :placeholder="tr('login.text.t234')" />
          </div>
          <div>
            <label class="cms-label" for="password">{{ tr('login.text.t235') }}</label>
            <input id="password" v-model="password" type="password" autocomplete="current-password" required class="cms-input" />
          </div>
          <p v-if="error" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400" role="alert">{{ error }}</p>
          <button class="cms-btn cms-btn-primary h-11 w-full" :disabled="busy">{{ busy ? 'Memeriksa…' : tr('index.text.t143') }}</button>
        </form>
      </div>
    </div>
  </AuthLayout>
</template>
