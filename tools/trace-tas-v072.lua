local root='E:/workspace/codexworkspace/jinyongqunxiazhan/ports/contra-hd-jp/'
local f=assert(io.open(root..'video/eight-clear-v072/source/reference-ram.bin','wb'))
emu.speedmode('maximum')
for i=0,34000 do
 f:write(memory.readbyterange(0,2048))
 if i%600==0 then f:flush() end
 emu.frameadvance()
end
f:close()
local done=assert(io.open(root..'video/eight-clear-v072/source/reference-trace-done.txt','w'))
done:write('complete '..emu.framecount());done:close()
emu.exit()
