<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, onMounted, reactive, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageHeader from '@/components/cms/PageHeader.vue'
import Modal from '@/components/cms/Modal.vue'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { fail, ok } from '@/lib/toast'
import type { Paged, Permission, Role } from '@/lib/types'

const { can } = useAuth()
const roles = ref<Role[]>([])
const permissions = ref<Permission[]>([])
const loading = ref(true)
const creating = ref(false)
const saving = ref(false)
const form = reactive<{ name: string; description: string; permissions: string[] }>({ name: '', description: '', permissions: [] })

const resources = computed(() => {
  const groups = new Map<string, Permission[]>()
  for (const p of permissions.value) groups.set(p.resource, [...(groups.get(p.resource) ?? []), p])
  return [...groups].map(([title, items]) => ({ title, items }))
})

async function load() {
  try {
    const [r, p] = await Promise.all([
      api.get<Paged<Role>>('/roles', { limit: 100 }),
      permissions.value.length ? Promise.resolve(null) : api.get<Paged<Permission>>('/permissions', { limit: 100 }),
    ])
    roles.value = r.items
    if (p) permissions.value = p.items
  } catch (e) {
    fail(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

function toggle(code: string) {
  const i = form.permissions.indexOf(code)
  if (i >= 0) form.permissions.splice(i, 1)
  else form.permissions.push(code)
}

async function create() {
  saving.value = true
  try {
    await api.post('/roles', { ...form })
    ok(tr('roles.text.t315'))
    creating.value = false
    Object.assign(form, { name: '', description: '', permissions: [] })
    await load()
  } catch (e) {
    fail(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AdminLayout>
    <PageHeader :title="tr('index.text.t152')" :subtitle="tr('roles.text.t316')">
      <button v-if="can('role:manage')" class="cms-btn cms-btn-primary" @click="creating = true">{{ tr('roles.text.t317') }}</button>
    </PageHeader>
    <p v-if="loading" class="py-12 text-center text-sm text-gray-500">{{ tr('image_picker.text.t49') }}</p>
    <div class="grid gap-4 lg:grid-cols-2">
      <section v-for="r in roles" :key="r.id" class="cms-card">
        <div class="mb-1 flex items-center gap-2"><h2 class="font-semibold text-gray-800 dark:text-white/90">{{ r.name }}</h2><span v-if="r.is_system" class="badge badge-gray">bawaan</span></div>
        <p class="mb-3 text-sm text-gray-500">{{ r.description }}</p>
        <div class="flex flex-wrap gap-1.5"><span v-for="p in r.permissions" :key="p" class="badge badge-gray">{{ p }}</span><span v-if="!r.permissions.length" class="text-sm text-gray-500">{{ tr('roles.text.t318') }}</span></div>
      </section>
    </div>

    <Modal v-if="creating" :title="tr('roles.text.t317')" wide @close="creating = false">
      <form id="role-form" class="space-y-5" @submit.prevent="create">
        <div class="grid gap-4 sm:grid-cols-2">
          <div><label class="cms-label" for="rn">{{ tr('profile.text.t312') }}</label><input id="rn" v-model="form.name" class="cms-input" required maxlength="50" :placeholder="tr('roles.text.t319')" /></div>
          <div><label class="cms-label" for="rd">{{ tr('roles.text.t320') }}</label><input id="rd" v-model="form.description" class="cms-input" maxlength="200" /></div>
        </div>
        <div v-for="g in resources" :key="g.title">
          <p class="mb-2 text-sm font-medium capitalize text-gray-700 dark:text-gray-300">{{ g.title }}</p>
          <div class="grid gap-2 sm:grid-cols-2">
            <label v-for="p in g.items" :key="p.code" class="flex items-start gap-2 rounded-lg border border-gray-200 p-3 text-sm dark:border-gray-800">
              <input type="checkbox" class="mt-0.5" :checked="form.permissions.includes(p.code)" @change="toggle(p.code)" />
              <span><span class="block font-mono text-xs text-gray-500">{{ p.code }}</span>{{ p.description }}</span>
            </label>
          </div>
        </div>
      </form>
      <template #footer>
        <button class="cms-btn cms-btn-outline" @click="creating = false">{{ tr('confirm_host.text.t42') }}</button>
        <button class="cms-btn cms-btn-primary" form="role-form" :disabled="saving">{{ tr('roles.text.t321') }}</button>
      </template>
    </Modal>
  </AdminLayout>
</template>
