import { hash, read } from './engine.mjs';
import assert from 'node:assert/strict';

export const release = {
  model:'sentence-transformers/all-MiniLM-L6-v2',
  revision:'c9745ed1d9f207416be6d2e6f8de32d1f16199bf',
  onnx:'6fd5d72fe4589f189f8ebc006442dbb529bb7ce38f8082112682524616046452',
  runtime:'1.22.0',
  inputs:{
    'minilm.js':'cabf3d4952d5a8896bedcb3d31483743575d61579abd18a0826679f028a6e42b',
    'score.js':'9917dafb46361be5f33e79c7f80203933a31918db45b7bb0b521ecb90c59e42e',
    'kaggle/titles.json':'bf7a277b4bfc81829703585b91f4e59f437ddb81c0b451fc6ee9ef5db7901e7d'
  }
};
export function verify(load=read) {
  for(const [file,sum] of Object.entries(release.inputs))
    assert.equal(hash(load(file).replaceAll('\r\n','\n')),sum,'Release drift in '+file);
  const code=load('minilm.js');
  for(const value of [release.model,release.revision,release.onnx,'onnxruntime-web@'+release.runtime])
    assert.ok(code.includes(value),'Unexpected model configuration');
  return release.revision;
}
