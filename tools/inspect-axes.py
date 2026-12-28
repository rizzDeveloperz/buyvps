from fontTools.ttLib import TTFont

f = TTFont("/tmp/Archivo.ttf")
print("AXES ORDER:")
for i, a in enumerate(f["fvar"].axes):
    print(f"  [{i}] {a.axisTag}  min={a.minValue} default={a.defaultValue} max={a.maxValue}")

names = []
for inst in f["fvar"].instances:
    names.append((inst.coordinates, f["name"].getDebugName(inst.subfamilyNameID)))
print("NAMED INSTANCES (first 15):")
for coords, name in names[:15]:
    print(f"  {coords} -> {name}")
