#!/usr/bin/env bash
# Fresh CachyOS / Arch Linux server with systemd
set +x
set -euo pipefail
main() {
  local server=${1:-} key
  local -a admin=()
  [[ $server =~ ^https://[a-zA-Z0-9.-]+(:[0-9]+)?/?$ ]] || {
    echo 'Usage: bash server.sh https://controller.example.org' >&2
    return 2
  }
  exec </dev/tty
  if (( EUID != 0 )); then admin=(sudo); fi
  "${admin[@]}" pacman -Syu --needed tailscale
  "${admin[@]}" systemctl enable --now tailscaled.service
  if "${admin[@]}" tailscale status >/dev/null 2>&1; then
    echo 'Tailscale 已连接，保留当前网络。'
    "${admin[@]}" tailscale ip -4
    return
  fi
  IFS= read -rs -p "请输入 $server 的授权密钥（隐藏输入）：" key
  echo
  [[ -n $key ]] || { echo '密钥为空，已取消登录。' >&2; return 1; }
  printf '%s' "$key" | "${admin[@]}" tailscale up --login-server="$server" --auth-key=file:/dev/stdin --timeout=60s
  unset key
  "${admin[@]}" tailscale ip -4
}
main "$@"
