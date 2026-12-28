#!/usr/bin/env bash
# CachyOS X11 / Wayland · 默认安装中文输入法及办公软件
# 可选参数 --ime-only 或 --dry-run
set -eu
main() {
case ${1:---office} in
  --dry-run) echo "预览：Fcitx5、雾凇拼音、Clash Verge Rev、QQ、微信、Chrome、WPS（未执行安装）"; return ;;
  --office|--ime-only) ;;
  *) echo "用法：bash cachyos.sh [--office|--ime-only|--dry-run]" >&2; exit 2 ;;
esac
(( EUID != 0 )) || { echo "请用普通用户运行，安装时会请求 sudo 权限"; exit 1; }
desktop=${XDG_CURRENT_DESKTOP:-${XDG_SESSION_DESKTOP:-${DESKTOP_SESSION:-unknown}}}
session=${XDG_SESSION_TYPE:-}
if [[ -z $session ]]; then
  if [[ -n ${WAYLAND_DISPLAY:-} ]]; then session=wayland
  elif [[ -n ${DISPLAY:-} ]]; then session=x11
  else session=unknown
  fi
fi
echo "桌面：$desktop / $session"
exec </dev/tty
sudo pacman -Syu --needed yay git base-devel noto-fonts-cjk noto-fonts-emoji fcitx5 fcitx5-qt fcitx5-gtk fcitx5-configtool fcitx5-chinese-addons fcitx5-rime
cfg=${XDG_CONFIG_HOME:-$HOME/.config}/fcitx5
rime=${XDG_DATA_HOME:-$HOME/.local/share}/fcitx5/rime
mkdir -p "$cfg" "$rime"
backup=$(mktemp -d "$cfg/backup.XXXXXXXX")
echo "备份目录 $backup"
config=${XDG_CONFIG_HOME:-$HOME/.config}
for file in "$cfg/profile" "$rime/default.custom.yaml" "$config/environment.d/90-cachyos-fcitx5.conf" "$HOME/.xprofile"; do
  if [[ -f $file ]]; then cp -L -- "$file" "$backup/"; fi
done
if [[ $session == wayland && ${desktop,,} =~ (kde|plasma) ]] && command -v kwriteconfig6 >/dev/null; then
  if [[ -f $config/kwinrc ]]; then cp -L "$config/kwinrc" "$backup/"; fi
  kwriteconfig6 --file kwinrc --group Wayland --key InputMethod /usr/share/applications/org.fcitx.Fcitx5.desktop
else
  echo "使用 Fcitx5 软件包自带的 XDG 自启动项。若窗口管理器不支持 XDG 自启动，请在其启动配置中运行 fcitx5 -d。"
fi
mkdir -p "$config/environment.d"
{
  echo 'XMODIFIERS=@im=fcitx'
  if [[ $session == x11 || ${desktop,,} =~ (gnome|ubuntu:gnome) ]]; then
    echo 'GTK_IM_MODULE=fcitx'
    echo 'QT_IM_MODULE=fcitx'
  elif [[ $session == wayland && ! ${desktop,,} =~ (kde|plasma) ]]; then
    echo 'QT_IM_MODULE=fcitx'
  fi
} > "$config/environment.d/90-cachyos-fcitx5.conf"
if [[ $session == x11 ]] && ! grep -qsFx '# CachyOS Fcitx5 (X11)' "$HOME/.xprofile"; then
  printf '\n%s\n' '# CachyOS Fcitx5 (X11)' >> "$HOME/.xprofile"
  echo 'export XMODIFIERS=@im=fcitx GTK_IM_MODULE=fcitx QT_IM_MODULE=fcitx' >> "$HOME/.xprofile"
fi
if pgrep -u "$UID" -x fcitx5 >/dev/null; then
  fcitx5-remote -e
  sleep 2
  if pgrep -u "$UID" -x fcitx5 >/dev/null; then echo '请退出 Fcitx5 后重试'; exit 1; fi
fi
cat > "$cfg/profile" <<'PROFILE'
[Groups/0]
Name=Default
Default Layout=us
DefaultIM=pinyin

[Groups/0/Items/0]
Name=keyboard-us
Layout=us

[Groups/0/Items/1]
Name=pinyin

[Groups/0/Items/2]
Name=rime

[GroupOrder]
0=Default
PROFILE
if yay -S --needed rime-ice-pinyin-git && [[ -f /usr/share/rime-data/rime_ice.schema.yaml ]]; then
  cat > "$rime/default.custom.yaml" <<'RIME'
patch:
  schema_list:
    - schema: rime_ice
  menu/page_size: 8
  ascii_composer/switch_key/Shift_L: commit_code
  ascii_composer/switch_key/Shift_R: commit_code
RIME
  sed -i 's/^DefaultIM=pinyin$/DefaultIM=rime/' "$cfg/profile"
  echo '已配置雾凇拼音'
else
  echo '未检测到雾凇方案，已设置普通拼音'
fi
echo '注销并重新登录后用 Ctrl+空格 切换中文'
if [[ ${1:---office} == --office ]]; then
  yay -S --needed clash-verge-rev-bin linuxqq tencent-wechat google-chrome wps-office-cn wps-office-mui-zh-cn ttf-wps-fonts
fi
}
main "$@"
