<script setup lang="ts">
import { tr } from '@/i18n'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthLayout from '@/components/layout/AuthLayout.vue'
import { changePassword, logout } from '@/lib/auth'

const router = useRouter()
const current = ref('')
const next = ref('')
const again = ref('')
const busy = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  if (next.value !== again.value) return void (error.value = tr('change_password.text.t196'))
  if (next.value.length < 8 || next.value.length > 72) return void (error.value = tr('change_password.text.t197'))
  busy.value = true
  try {
    await changePassword(current.value, next.value)
    await router.replace('/')
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

async function cancel() {
  await logout()
  await router.replace('/login')
}
</script>

<template>
  <AuthLayout>
    <div class="flex w-full flex-1 flex-col lg:w-1/2">
      <div class="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <h1 class="mb-2 text-title-md font-semibold text-gray-800 dark:text-white/90">{{ tr('change_password.text.t198') }}</h1>
        <p class="mb-6 text-sm text-gray-500 dark:text-gray-400">{{ tr('change_password.text.t199') }}</p>
        <form class="space-y-5" @submit.prevent="submit">
          <div>
            <label class="cms-label" for="cur">{{ tr('change_password.text.t200') }}</label>
            <input id="cur" v-model="current" type="password" autocomplete="current-password" required class="cms-input" />
          </div>
          <div>
            <label class="cms-label" for="new">{{ tr('change_password.text.t201') }}</label>
            <input id="new" v-model="next" type="password" autocomplete="new-password" required minlength="8" maxlength="72" class="cms-input" />
            <p class="cms-hint">{{ tr('change_password.text.t202') }}</p>
          </div>
          <div>
            <label class="cms-label" for="again">{{ tr('change_password.text.t203') }}</label>
            <input id="again" v-model="again" type="password" autocomplete="new-password" required class="cms-input" />
          </div>
          <p v-if="error" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400" role="alert">{{ error }}</p>
          <button class="cms-btn cms-btn-primary h-11 w-full" :disabled="busy">{{ busy ? 'Menyimpan…' : tr('change_password.text.t204') }}</button>
          <button type="button" class="cms-btn cms-btn-ghost w-full" @click="cancel">{{ tr('user_dropdown.text.t130') }}</button>
        </form>
      </div>
    </div>
  </AuthLayout>
</template>
