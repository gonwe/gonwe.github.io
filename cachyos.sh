#!/usr/bin/env bash
# CachyOS KDE Wayland · 默认安装中文输入法及办公软件
# 可选参数 --ime-only 或 --dry-run
set -eu
main() {
case ${1:---office} in
  --dry-run) echo "预览：Fcitx5、雾凇拼音、Clash Verge Rev、QQ、微信、Chrome、WPS（未执行安装）"; return ;;
  --office|--ime-only) ;;
  *) echo "用法：bash cachyos.sh [--office|--ime-only|--dry-run]" >&2; exit 2 ;;
esac
exec </dev/tty
[[ $EUID != 0 && ${XDG_SESSION_TYPE:-} == wayland && ${XDG_CURRENT_DESKTOP:-} == *KDE* ]] || { echo "请在 KDE Wayland 普通用户终端运行"; exit 1; }
sudo pacman -Syu --needed yay git base-devel noto-fonts-cjk noto-fonts-emoji fcitx5 fcitx5-qt fcitx5-gtk fcitx5-configtool fcitx5-chinese-addons fcitx5-rime
cfg=${XDG_CONFIG_HOME:-$HOME/.config}/fcitx5
rime=${XDG_DATA_HOME:-$HOME/.local/share}/fcitx5/rime
mkdir -p "$cfg" "$rime"
backup=$(mktemp -d "$cfg/backup.XXXXXXXX")
echo "备份目录 $backup"
cp -a "${XDG_CONFIG_HOME:-$HOME/.config}/kwinrc" "$backup/" 2>/dev/null || true
if pgrep -u "$UID" -x fcitx5 >/dev/null; then
  fcitx5-remote -e
  sleep 2
  if pgrep -u "$UID" -x fcitx5 >/dev/null; then echo '请退出 Fcitx5 后重试'; exit 1; fi
fi
for file in "$cfg/profile" "$rime/default.custom.yaml"; do
  if [[ -f $file ]]; then cp -a "$file" "$backup/"; fi
done
kwriteconfig6 --file kwinrc --group Wayland --key InputMethod /usr/share/applications/org.fcitx.Fcitx5.desktop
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
