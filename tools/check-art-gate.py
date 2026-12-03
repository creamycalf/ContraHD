import importlib.util,tempfile,unittest
from pathlib import Path
from PIL import Image
spec=importlib.util.spec_from_file_location('gate',Path(__file__).with_name('art-gate.py'));gate=importlib.util.module_from_spec(spec);spec.loader.exec_module(gate)
class GateTests(unittest.TestCase):
 def test_gate(self):
  with tempfile.TemporaryDirectory() as folder:
   d=Path(folder);p=d/'tile.png';Image.new('RGBA',(96,96),(100,140,180,255)).save(p)
   self.assertTrue(gate.inspect(p,16,16,tile=True)['passed'])
   self.assertFalse(gate.inspect(p,32,32)['densityPass'])
   self.assertFalse(gate.inspect(p,16,16,True)['alpha']['passed'])
   im=Image.open(p);im.putpixel((0,0),(100,140,180,0));im.save(p);self.assertTrue(gate.inspect(p,16,16,True)['passed'])
   a=bytes([0]*8+[1]*8);b=bytes([0]*12+[1]*4);(d/'floor').write_bytes(a);(d/'contact').write_bytes(b)
   drift=gate.inspect(p,4,4,floor_mask=d/'floor',contact_mask=d/'contact')['contact'];self.assertEqual(drift['maximumNativeOffset'],1);self.assertFalse(drift['passed'])
   im=Image.new('RGBA',(96,96),(255,255,255,255));im.paste((0,0,0,255),(95,0,96,96));im.save(p);self.assertFalse(gate.inspect(p,16,16,tile=True)['tile']['passed'])
if __name__=='__main__':unittest.main()
