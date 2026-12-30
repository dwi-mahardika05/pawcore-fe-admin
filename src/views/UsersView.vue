<script setup lang="ts">
import { tr } from '@/i18n'
import { onMounted, reactive, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import Modal from '@/components/cms/Modal.vue'
import StatusBadge from '@/components/cms/StatusBadge.vue'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { confirmDialog } from '@/lib/confirm'
import { fmtDate } from '@/lib/format'
import { fail, ok } from '@/lib/toast'
import type { Paged, Role, User } from '@/lib/types'

const PAGE = 25
const { can, user: me } = useAuth()
const users = ref<User[]>([])
const roles = ref<Role[]>([])
const more = ref(false)
const page = ref(1)
const loading = ref(true)
const creating = ref(false)
const form = reactive({ name: '', email: '', password: '', role: 'user' })
const saving = ref(false)

async function load(reset = false) {
  loading.value = true
  try {
    const next = reset ? 1 : page.value + 1
    const list = await api.get<Paged<User>>('/users', { limit: PAGE, page: next })
    users.value = reset ? list.items : [...users.value, ...list.items]
    page.value = list.page
    more.value = list.has_next
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  load(true)
  if (can('role:read')) {
    try {
      roles.value = (await api.get<Paged<Role>>('/roles', { limit: 100 })).items
    } catch {
      /* assigning roles stays unavailable */
    }
  }
})

async function create() {
  saving.value = true
  try {
    const u = await api.post<User>('/auth/register', { name: form.name, email: form.email, password: form.password })
    // New accounts get the default "user" role from the backend; add the chosen one on top.
    if (form.role && can('role:assign') && !u.roles?.includes(form.role)) await api.post(`/users/${u.id}/roles`, { role: form.role })
    ok(tr('users.text.t326'))
    creating.value = false
    Object.assign(form, { name: '', email: '', password: '', role: 'user' })
    await load(true)
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}

async function addRole(u: User, role: string) {
  if (!role) return
  try {
    await api.post(`/users/${u.id}/roles`, { role })
    u.roles = [...new Set([...u.roles, role])]
    ok(tr('users.text.t327'))
  } catch (e) {
    fail(e)
  }
}

async function removeRole(u: User, role: string) {
  if (!(await confirmDialog({ title: tr('users.text.t328', { p0: role }), text: u.email, action: 'Cabut', danger: true }))) return
  try {
    await api.del(`/users/${u.id}/roles/${role}`)
    u.roles = u.roles.filter((r) => r !== role)
    ok(tr('users.text.t329'))
  } catch (e) {
    fail(e)
  }
}

async function remove(u: User) {
  if (!(await confirmDialog({ title: tr('users.text.t330'), text: tr('users.text.t331', { p0: u.name, p1: u.email }), action: tr('blocks_editor.text.t1'), danger: true }))) return
  try {
    await api.del(`/users/${u.id}`)
    ok(tr('users.text.t332'))
    await load(true)
  } catch (e) {
    fail(e)
  }
}
</script>

<template>
  <AdminLayout>
    <PageHeader :title="tr('index.text.t151')" :subtitle="tr('users.text.t333')">
      <button class="cms-btn cms-btn-primary" @click="creating = true">{{ tr('users.text.t334') }}</button>
    </PageHeader>
    <div class="cms-card p-0! sm:p-0!">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="border-b border-gray-200 dark:border-gray-800"><tr><th class="cms-th">{{ tr('profile.text.t312') }}</th><th class="cms-th">{{ tr('index.text.t152') }}</th><th class="cms-th">{{ tr('page_edit.text.t280') }}</th><th class="cms-th">{{ tr('profile.text.t313') }}</th><th class="cms-th" /></tr></thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
            <tr v-for="u in users" :key="u.id">
              <td class="cms-td"><p class="font-medium text-gray-800 dark:text-gray-200">{{ u.name }}</p><p class="text-xs text-gray-500">{{ u.email }}</p></td>
              <td class="cms-td">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span v-for="r in u.roles" :key="r" class="badge badge-blue gap-1">{{ r }}<button v-if="can('role:assign')" class="ms-1 opacity-60 hover:opacity-100" :aria-label="`Cabut ${r}`" @click="removeRole(u, r)">✕</button></span>
                  <select v-if="can('role:assign') && roles.length" class="h-7 rounded-md border border-gray-300 bg-transparent px-1 text-xs dark:border-gray-700" :aria-label="tr('users.text.t335')" @change="(e) => { addRole(u, (e.target as HTMLSelectElement).value); (e.target as HTMLSelectElement).value = '' }">
                    <option value="">{{ tr('users.text.t336') }}</option>
                    <option v-for="r in roles.filter((r) => !u.roles.includes(r.name))" :key="r.id" :value="r.name">{{ r.name }}</option>
                  </select>
                </div>
              </td>
              <td class="cms-td"><StatusBadge :status="u.status" /></td>
              <td class="cms-td whitespace-nowrap">{{ u.last_login_at ? fmtDate(u.last_login_at, true) : tr('users.text.t337') }}</td>
              <td class="cms-td text-end"><button v-if="can('user:delete') && u.id !== me?.id" class="cms-btn cms-btn-ghost cms-btn-sm text-red-600" @click="remove(u)">{{ tr('blocks_editor.text.t1') }}</button></td>
            </tr>
          </tbody>
        </table>
        <p v-if="loading && !users.length" class="p-8 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
      </div>
      <div v-if="more" class="border-t border-gray-200 p-4 text-center dark:border-gray-800"><button class="cms-btn cms-btn-outline" :disabled="loading" @click="load()">{{ tr('users.text.t338') }}</button></div>
    </div>

    <Modal v-if="creating" :title="tr('users.text.t334')" @close="creating = false">
      <form id="user-form" class="space-y-4" @submit.prevent="create">
        <div><label class="cms-label" for="un">{{ tr('profile.text.t312') }}</label><input id="un" v-model="form.name" class="cms-input" required /></div>
        <div><label class="cms-label" for="ue">Email</label><input id="ue" v-model="form.email" type="email" class="cms-input" required /></div>
        <div><label class="cms-label" for="up">{{ tr('users.text.t339') }}</label><input id="up" v-model="form.password" type="password" autocomplete="new-password" minlength="8" maxlength="72" class="cms-input" required /><p class="cms-hint">{{ tr('users.text.t340') }}</p></div>
        <div v-if="can('role:assign') && roles.length"><label class="cms-label" for="ur">{{ tr('index.text.t152') }}</label><select id="ur" v-model="form.role" class="cms-input"><option v-for="r in roles" :key="r.id" :value="r.name">{{ r.name }} — {{ r.description }}</option></select></div>
      </form>
      <template #footer>
        <button class="cms-btn cms-btn-outline" @click="creating = false">{{ tr('confirm_host.text.t42') }}</button>
        <button class="cms-btn cms-btn-primary" form="user-form" :disabled="saving">{{ tr('users.text.t341') }}</button>
      </template>
    </Modal>
  </AdminLayout>
</template>
