<script setup lang="ts">
import { tr } from '@/i18n'
import { ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import { changePassword, useAuth } from '@/lib/auth'
import { fmtDate } from '@/lib/format'
import { fail, ok } from '@/lib/toast'

const { user, permissions } = useAuth()
const current = ref('')
const next = ref('')
const again = ref('')
const busy = ref(false)

async function submit() {
  if (next.value !== again.value) return fail(new Error(tr('change_password.text.t196')))
  if (next.value.length < 8 || next.value.length > 72) return fail(new Error(tr('change_password.text.t197')))
  busy.value = true
  try {
    await changePassword(current.value, next.value)
    current.value = next.value = again.value = ''
    ok(tr('profile.text.t310'))
  } catch (e) {
    fail(e)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <AdminLayout>
    <PageHeader :title="tr('user_dropdown.text.t129')" />
    <div class="grid gap-6 lg:grid-cols-2">
      <section class="cms-card">
        <h2 class="mb-4 font-semibold text-gray-800 dark:text-white/90">{{ tr('profile.text.t311') }}</h2>
        <dl class="space-y-3 text-sm">
          <div><dt class="text-gray-500">{{ tr('profile.text.t312') }}</dt><dd class="text-gray-800 dark:text-gray-200">{{ user?.name }}</dd></div>
          <div><dt class="text-gray-500">Email</dt><dd class="text-gray-800 dark:text-gray-200">{{ user?.email }}</dd></div>
          <div><dt class="text-gray-500">{{ tr('index.text.t152') }}</dt><dd class="text-gray-800 dark:text-gray-200">{{ user?.roles?.join(', ') || '-' }}</dd></div>
          <div><dt class="text-gray-500">{{ tr('profile.text.t313') }}</dt><dd class="text-gray-800 dark:text-gray-200">{{ fmtDate(user?.last_login_at, true) }}</dd></div>
          <div>
            <dt class="mb-1 text-gray-500">{{ tr('profile.text.t314') }}{{ permissions.length }})</dt>
            <dd class="flex flex-wrap gap-1.5"><span v-for="p in permissions" :key="p" class="badge badge-gray">{{ p }}</span></dd>
          </div>
        </dl>
      </section>
      <section class="cms-card">
        <h2 class="mb-4 font-semibold text-gray-800 dark:text-white/90">{{ tr('index.text.t144') }}</h2>
        <form class="space-y-4" @submit.prevent="submit">
          <div><label class="cms-label" for="p1">{{ tr('change_password.text.t200') }}</label><input id="p1" v-model="current" type="password" autocomplete="current-password" required class="cms-input" /></div>
          <div><label class="cms-label" for="p2">{{ tr('change_password.text.t201') }}</label><input id="p2" v-model="next" type="password" autocomplete="new-password" required class="cms-input" /><p class="cms-hint">{{ tr('change_password.text.t202') }}</p></div>
          <div><label class="cms-label" for="p3">{{ tr('change_password.text.t203') }}</label><input id="p3" v-model="again" type="password" autocomplete="new-password" required class="cms-input" /></div>
          <button class="cms-btn cms-btn-primary" :disabled="busy">{{ tr('change_password.text.t204') }}</button>
        </form>
      </section>
    </div>
  </AdminLayout>
</template>
