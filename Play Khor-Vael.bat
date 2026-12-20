@echo off
title Khor-Vael: Forge Simulator
cd /d "%~dp0forge-simulator"
start "" wscript.exe "%~dp0forge-simulator\scripts\launch-silent.vbs"
exit
