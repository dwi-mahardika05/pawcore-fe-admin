import Swal from 'sweetalert2'

/** SweetAlert2 following the panel's light or dark theme. */
export const dialog = () =>
  Swal.mixin({ theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light' })
