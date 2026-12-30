<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChevronDownIcon, LogOutIcon, UserCircleIcon } from '@/icons/layout'
import { logout, useAuth } from '@/lib/auth'
import { cn } from '@/utils/cn'

const router = useRouter()
const { user } = useAuth()
const isOpen = ref(false)
const initials = computed(() =>
  (user.value?.name || user.value?.email || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join(''),
)

async function signOut() {
  await logout()
  await router.replace('/login')
}
</script>

<template>
  <DropdownMenu :open="isOpen" @update:open="isOpen = $event">
    <DropdownMenuTrigger class="dropdown-toggle flex items-center text-gray-700 dark:text-gray-400">
      <span class="me-3 flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-sm font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
        {{ initials }}
      </span>
      <span class="me-1 hidden max-w-40 truncate text-sm font-medium sm:block">{{ user?.name || user?.email }}</span>
      <ChevronDownIcon :class="cn('size-5 text-gray-500 duration-200 dark:text-gray-400', isOpen ? 'rotate-180' : 'rotate-0')" />
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" :side-offset="12" class="w-65 p-3">
      <div class="px-3 py-2">
        <span class="block truncate text-sm font-medium text-gray-700 dark:text-gray-400">{{ user?.name }}</span>
        <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-gray-400">{{ user?.email }}</span>
        <span class="mt-1 block text-xs text-gray-400">{{ user?.roles?.join(', ') }}</span>
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem to="/profile">
        <UserCircleIcon class="size-6" />
        {{ tr('user_dropdown.text.t129') }}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem @select="signOut">
        <LogOutIcon class="size-6" />
        {{ tr('user_dropdown.text.t130') }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
