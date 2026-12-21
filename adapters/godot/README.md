# Godot Engine Adapter Roadmap

Status: **Planned**

This directory is reserved for a future Godot 3/4 accessibility patch loader consuming `spec/rule-pack.schema.json` (v2) rule packs.

## Planned Approach
1. Scene-tree node/resource scanner replacing matching `MeshInstance3D`, `Sprite2D`, and `Texture2D` nodes with neutral geometric primitives and flat color placeholders.
2. Zero modification to original save files or gameplay collision layers.
