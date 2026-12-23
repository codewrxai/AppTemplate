// Project Script Bundle
globalThis['underconstruction.js']=true;


// underconstruction.js
"use strict";var MY;(function(MY){class Paint1G_WAnim_Shader extends TOOLKIT.CustomShaderMaterial{static SgInfo={graph:"Assets/ExampleAssets/Shaders/Paint1G_WAnim_Shader.shadergraph",subTarget:"UrpLit",host:"material",pipeline:"urp",deviations:[],properties:{Vector1_2EE2CB80:"Vector1_2EE2CB80",Vector2_C848BFFB:"Vector2_C848BFFB",Color_A2AAE5B5:"Color_A2AAE5B5",Color_23C9B10D:"Color_23C9B10D",Texture2D_C69EB180:"Texture2D_C69EB180"},keywords:{},globals:[],readsStock:[],writesStock:["albedoTexture","metallicTexture","bumpTexture"]};_sgFrame=-1;_sgView=-1;_sgSize=-1;_sgTime=0.0;constructor(name,scene){super(name,scene);this.shader=this.getShaderName();this.plugin=new MY.Paint1G_WAnim_ShaderPlugin(this,this.shader);this.addFloatUniform("Vector1_2EE2CB80",0.1);this.addVector4Uniform("Vector2_C848BFFB",new BABYLON.Vector4(0.25,0.25,0,0));this.addVector4Uniform("Color_A2AAE5B5",new BABYLON.Vector4(0.11372549,0.627451,0.8352941,0));this.addVector4Uniform("Color_23C9B10D",new BABYLON.Vector4(0.045612313,0.14495297,0.38679248,0));this.addTextureUniform("Texture2D_C69EB180",null);this.addTextureUniform("SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2D",null);this.addTextureUniform("SampleTexture2D_aef34a082e463b8992e5f66de0345979_Texture_1_Texture2D",null);this.addTextureUniform("SampleTexture2D_3ec74a86d8c1488d8ce597f8156fb7ab_Texture_1_Texture2D",null);this.addTextureUniform("SampleTexture2D_e60950bba990008885c246fd6823bc78_Texture_1_Texture2D",null);this.addVector4Uniform("g_sgTime",new BABYLON.Vector4(0,0,1,0));this.markTextureAsRaw("SampleTexture2D_aef34a082e463b8992e5f66de0345979_Texture_1_Texture2D");const tk=TOOLKIT;if(tk.ShaderGraphRuntime!=null)tk.ShaderGraphRuntime.NoteMaterial(scene,name,this.constructor.SgInfo)}awake(){this.twoSidedLighting=false;const tex0=this.getTextureValue("SampleTexture2D_aef34a082e463b8992e5f66de0345979_Texture_1_Texture2D");if(tex0!=null)tex0.gammaSpace=false;this.sgEnsureTexture("Texture2D_C69EB180","white");this.sgEnsureTexture("SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2D","white");this.sgEnsureTexture("SampleTexture2D_aef34a082e463b8992e5f66de0345979_Texture_1_Texture2D","bump");this.sgEnsureTexture("SampleTexture2D_3ec74a86d8c1488d8ce597f8156fb7ab_Texture_1_Texture2D","white");this.sgEnsureTexture("SampleTexture2D_e60950bba990008885c246fd6823bc78_Texture_1_Texture2D","white");const ss4=this.getTextureValue("Texture2D_C69EB180");if(ss4!=null){ss4.wrapU=BABYLON.Texture.CLAMP_ADDRESSMODE;ss4.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;ss4.updateSamplingMode(BABYLON.Texture.BILINEAR_SAMPLINGMODE)}this.forceIrradianceInFragment=true;const sgTk=TOOLKIT;if(sgTk.PipelineLightingPlugin!=null)sgTk.PipelineLightingPlugin.Attach(this,"urp")}update(){const scene=this.getScene();const frame=scene.getFrameId();const sgEngine=scene.getEngine();const sgViewFlag=scene.getTransformMatrix().updateFlag;const sgSize=sgEngine.getRenderWidth()*65536+sgEngine.getRenderHeight();if(this._sgFrame===frame&&this._sgView===sgViewFlag&&this._sgSize===sgSize)return;const sgNewFrame=(this._sgFrame!==frame);this._sgFrame=frame;this._sgView=sgViewFlag;this._sgSize=sgSize;if(sgNewFrame){const tk=TOOLKIT;const clk=(tk.ShaderGlobals!=null)?tk.ShaderGlobals.GetClock(scene):null;let dt=0;if(clk!=null){dt=clk.deltaTime;this._sgTime=clk.time}else{dt=Math.min(TOOLKIT.SceneManager.GetDeltaSeconds(scene),1/30);this._sgTime+=dt}this.setVector4Value("g_sgTime",new BABYLON.Vector4(this._sgTime,Math.sin(this._sgTime),Math.cos(this._sgTime),dt))}}getShaderName(){return"Paint1G_WAnim_Shader"}getCustomVertexCode(wgsl){return(wgsl===true)?`
#ifdef PAINT1G_WANIM_SHADER
#ifndef SG_VARYINGS_PAINT1G_WANIM_SHADER
#define SG_VARYINGS_PAINT1G_WANIM_SHADER
varying sg_uv0: vec2f;
#ifdef SG_PARTICLES
varying sg_pzw0: vec2f;
#endif
#endif
#endif
`:`
#ifdef PAINT1G_WANIM_SHADER
#ifndef SG_VARYINGS_PAINT1G_WANIM_SHADER
#define SG_VARYINGS_PAINT1G_WANIM_SHADER
varying vec2 sg_uv0;
#ifdef SG_PARTICLES
varying vec2 sg_pzw0;
#endif
#endif
#endif
`}sgEnsureTexture(name,kind){if(this.getTextureValue(name)!=null)return;const scene=this.getScene();if(scene==null)return;const neutral={white:["__sgNeutralColor",255,255,255,255],black:["__sgNeutralBlack",0,0,0,0],grey:["__sgNeutralGrey",55,55,55,127],bump:["__sgNeutralData",128,128,255,255],linearGrey:["__sgNeutralLinearGrey",128,128,128,127],red:["__sgNeutralRed",255,0,0,0]};const spec=neutral[kind]||neutral.white;const key=spec[0];const store=scene;let texture=store[key];if(texture==null||texture._texture==null){const bytes=new Uint8Array([spec[1],spec[2],spec[3],spec[4]]);texture=BABYLON.RawTexture.CreateRGBATexture(bytes,1,1,scene,false,false,BABYLON.Texture.NEAREST_SAMPLINGMODE);texture.name=key;texture.wrapU=BABYLON.Texture.CLAMP_ADDRESSMODE;texture.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;if(kind==="bump"||kind==="grey"||kind==="linearGrey")texture.gammaSpace=false;store[key]=texture}this.setTextureValue(name,texture)}}MY.Paint1G_WAnim_Shader=Paint1G_WAnim_Shader;class Paint1G_WAnim_ShaderPlugin extends TOOLKIT.CustomShaderMaterialPlugin{constructor(customMaterial,shaderName){super(customMaterial,shaderName,100,{PAINT1G_WANIM_SHADER:false})}isCompatible(shaderLanguage){return(shaderLanguage===BABYLON.ShaderLanguage.WGSL||shaderLanguage===BABYLON.ShaderLanguage.GLSL)}getCustomCode(shaderType,shaderLanguage){const wgsl=(shaderLanguage===BABYLON.ShaderLanguage.WGSL);if(shaderType==="vertex"){return{CUSTOM_VERTEX_DEFINITIONS:this.getCustomShaderMaterial().getCustomVertexCode(wgsl),CUSTOM_VERTEX_UPDATE_POSITION:"",CUSTOM_VERTEX_MAIN_END:(wgsl===true)?`
#ifdef PAINT1G_WANIM_SHADER
#ifdef SG_PARTICLES
vertexOutputs.sg_uv0 = sg_pT0.xy;
#else
vertexOutputs.sg_uv0 = vec2f(uvUpdated.x, 1.0 - uvUpdated.y);
#endif
#ifdef SG_PARTICLES
vertexOutputs.sg_pzw0 = sg_pT0.zw;
#endif
#endif
`:`
#ifdef PAINT1G_WANIM_SHADER
#ifdef SG_PARTICLES
sg_uv0 = sg_pT0.xy;
#else
sg_uv0 = vec2(uvUpdated.x, 1.0 - uvUpdated.y);
#endif
#ifdef SG_PARTICLES
sg_pzw0 = sg_pT0.zw;
#endif
#endif
`}}if(shaderType==="fragment"){return{CUSTOM_FRAGMENT_DEFINITIONS:this.getCustomShaderMaterial().getCustomFragmentCode(wgsl)+((wgsl===true)?`
#ifdef PAINT1G_WANIM_SHADER
#ifndef SG_VARYINGS_PAINT1G_WANIM_SHADER
#define SG_VARYINGS_PAINT1G_WANIM_SHADER
varying sg_uv0: vec2f;
#ifdef SG_PARTICLES
varying sg_pzw0: vec2f;
#endif
#endif
var<private> sg_Metallic: f32;
var<private> sg_Smoothness: f32;
var<private> sg_lightmapAo: f32;
fn sg_toBabylonUv(u: vec2f) -> vec2f { return vec2f(u.x, 1.0 - u.y); }
fn sg_UnpackNormal(c: vec4f) -> vec3f { var n: vec3f; n = vec3f(c.rg * 2.0 - 1.0, 0.0); n.z = max(1.0e-16, sqrt(1.0 - clamp(dot(n.xy, n.xy), 0.0, 1.0))); return n; }
fn sg_cotangent_frame(normal: vec3f, p: vec3f, uv: vec2f, tangentSpaceParams: vec2f) -> mat3x3f { let dp1 = dpdx(p); let dp2 = dpdy(p); let duv1 = dpdx(uv); let duv2 = dpdy(uv); let dp2perp = cross(dp2, normal); let dp1perp = cross(normal, dp1); var tangent = (dp2perp * duv1.x + dp1perp * duv2.x) * tangentSpaceParams.x; var bitangent = (dp2perp * duv1.y + dp1perp * duv2.y) * tangentSpaceParams.y; let det = max(dot(tangent, tangent), dot(bitangent, bitangent)); let invmax = select(inverseSqrt(det), 0.0, det == 0.0); return mat3x3f(tangent * invmax, bitangent * invmax, normal); }
#endif
`:`
#ifdef PAINT1G_WANIM_SHADER
#ifndef SG_VARYINGS_PAINT1G_WANIM_SHADER
#define SG_VARYINGS_PAINT1G_WANIM_SHADER
varying vec2 sg_uv0;
#ifdef SG_PARTICLES
varying vec2 sg_pzw0;
#endif
#endif
float sg_Metallic;
float sg_Smoothness;
float sg_lightmapAo;
vec2 sg_toBabylonUv(vec2 u) { return vec2(u.x, 1.0 - u.y); }
vec3 sg_UnpackNormal(vec4 c) { vec3 n; n.xy = c.rg * 2.0 - 1.0; n.z = max(1.0e-16, sqrt(1.0 - clamp(dot(n.xy, n.xy), 0.0, 1.0))); return n; }
mat3 sg_cotangent_frame(vec3 normal, vec3 p, vec2 uv, vec2 tangentSpaceParams) { vec3 dp1 = dFdx(p); vec3 dp2 = dFdy(p); vec2 duv1 = dFdx(uv); vec2 duv2 = dFdy(uv); vec3 dp2perp = cross(dp2, normal); vec3 dp1perp = cross(normal, dp1); vec3 tangent = (dp2perp * duv1.x + dp1perp * duv2.x) * tangentSpaceParams.x; vec3 bitangent = (dp2perp * duv1.y + dp1perp * duv2.y) * tangentSpaceParams.y; float det = max(dot(tangent, tangent), dot(bitangent, bitangent)); float invmax = det == 0.0 ? 0.0 : inversesqrt(det); return mat3(tangent * invmax, bitangent * invmax, normal); }
#endif
`),CUSTOM_FRAGMENT_UPDATE_ALPHA:(wgsl===true)?`
#ifdef PAINT1G_WANIM_SHADER
sg_lightmapAo = 0.0;
var sg_TBN: mat3x3f;
#if defined(BUMP) && defined(TANGENT) && defined(NORMAL)
sg_TBN = mat3x3f(normalize(fragmentInputs.vTBN0), normalize(fragmentInputs.vTBN1), geometricNormalW);
#elif defined(BUMP)
sg_TBN = sg_cotangent_frame(geometricNormalW, fragmentInputs.vPositionW, sg_toBabylonUv(fragmentInputs.sg_uv0), uniforms.vTangentSpaceParams);
#else
#ifdef RIGHT_HANDED
sg_TBN = sg_cotangent_frame(geometricNormalW, fragmentInputs.vPositionW, sg_toBabylonUv(fragmentInputs.sg_uv0), vec2f(1.0, -1.0));
#else
sg_TBN = sg_cotangent_frame(geometricNormalW, fragmentInputs.vPositionW, sg_toBabylonUv(fragmentInputs.sg_uv0), vec2f(-1.0, 1.0));
#endif
#endif
var sg_n0_Time: f32 = uniforms.g_sgTime.x;
var sg_n5_Out: vec4f = uniforms.Color_23C9B10D;
var sg_n7_Out: vec2f = (fragmentInputs.sg_uv0 * vec2f(8.0, 32.0) + vec2f(-3.11, -6.86));
var sg_n9_R: f32 = (textureSample(SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2D, SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2DSampler, sg_toBabylonUv(fragmentInputs.sg_uv0))).r;
var sg_n10_G: f32 = (textureSample(SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2D, SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2DSampler, sg_toBabylonUv(fragmentInputs.sg_uv0))).g;
var sg_n12_A: f32 = (textureSample(SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2D, SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2DSampler, sg_toBabylonUv(fragmentInputs.sg_uv0))).a;
var sg_n13_RGBA_raw: vec4f = textureSample(SampleTexture2D_aef34a082e463b8992e5f66de0345979_Texture_1_Texture2D, SampleTexture2D_aef34a082e463b8992e5f66de0345979_Texture_1_Texture2DSampler, sg_toBabylonUv(fragmentInputs.sg_uv0)); var sg_n13_RGBA: vec4f = vec4f(sg_UnpackNormal(sg_n13_RGBA_raw), sg_n13_RGBA_raw.a);
var sg_n18_RGBA: vec4f = textureSample(SampleTexture2D_3ec74a86d8c1488d8ce597f8156fb7ab_Texture_1_Texture2D, SampleTexture2D_3ec74a86d8c1488d8ce597f8156fb7ab_Texture_1_Texture2DSampler, sg_toBabylonUv(fragmentInputs.sg_uv0));
var sg_n22_A: f32 = sg_n18_RGBA.a;
var sg_n23_Out: f32 = uniforms.Vector1_2EE2CB80;
var sg_n24_Out: vec2f = (uniforms.Vector2_C848BFFB).xy;
var sg_n25_Out: vec4f = uniforms.Color_A2AAE5B5;
var sg_n27_Out: f32 = (1.0 - sg_n12_A);
var sg_n28_Out: f32 = (sg_n0_Time * sg_n23_Out);
var sg_n29_RGBA: vec4f = textureSample(Texture2D_C69EB180, Texture2D_C69EB180Sampler, sg_toBabylonUv(sg_n7_Out));
var sg_n34_Out: f32 = fract(sg_n28_Out);
var sg_n35_Out: vec4f = (sg_n18_RGBA * sg_n29_RGBA);
var sg_n36_Out: f32 = (sg_n34_Out * 360.0);
var sg_n37_Out_uv: vec2f = (fragmentInputs.sg_uv0 - sg_n24_Out); var sg_n37_Out_s: f32 = sin((sg_n36_Out * (3.1415926 / 180.0))); var sg_n37_Out_c: f32 = cos((sg_n36_Out * (3.1415926 / 180.0))); var sg_n37_Out_r3: vec3f = vec3f(-sg_n37_Out_s, sg_n37_Out_c, sg_n37_Out_s); var sg_n37_Out: vec2f = (vec2f(dot(sg_n37_Out_uv, sg_n37_Out_r3.yz), dot(sg_n37_Out_uv, sg_n37_Out_r3.xy)) + sg_n24_Out);
var sg_n38_Out: vec2f = (sg_n37_Out * vec2f(4.0, 4.0) + vec2f(0.0, 0.0));
var sg_n40_R: f32 = (textureSample(SampleTexture2D_e60950bba990008885c246fd6823bc78_Texture_1_Texture2D, SampleTexture2D_e60950bba990008885c246fd6823bc78_Texture_1_Texture2DSampler, sg_toBabylonUv(sg_n38_Out))).r;
var sg_n44_Out: vec4f = mix(sg_n25_Out, sg_n5_Out, vec4f(sg_n40_R));
var sg_n45_Out: vec4f = mix(sg_n35_Out, sg_n44_Out, vec4f(sg_n22_A));
surfaceAlbedo = (sg_n45_Out).xyz;
normalW = normalize(sg_TBN * (sg_n13_RGBA).xyz);
sg_Metallic = sg_n9_R;
sg_Smoothness = sg_n27_Out;
#endif
`:`
#ifdef PAINT1G_WANIM_SHADER
sg_lightmapAo = 0.0;
mat3 sg_TBN;
#if defined(BUMP) && defined(TANGENT) && defined(NORMAL)
sg_TBN = mat3(normalize(vTBN[0]), normalize(vTBN[1]), geometricNormalW);
#elif defined(BUMP)
sg_TBN = sg_cotangent_frame(geometricNormalW, vPositionW, sg_toBabylonUv(sg_uv0), vTangentSpaceParams);
#else
#ifdef RIGHT_HANDED
sg_TBN = sg_cotangent_frame(geometricNormalW, vPositionW, sg_toBabylonUv(sg_uv0), vec2(1.0, -1.0));
#else
sg_TBN = sg_cotangent_frame(geometricNormalW, vPositionW, sg_toBabylonUv(sg_uv0), vec2(-1.0, 1.0));
#endif
#endif
float sg_n0_Time = g_sgTime.x;
vec4 sg_n5_Out = Color_23C9B10D;
vec2 sg_n7_Out = (sg_uv0 * vec2(8.0, 32.0) + vec2(-3.11, -6.86));
float sg_n9_R = (texture(SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2D, sg_toBabylonUv(sg_uv0))).r;
float sg_n10_G = (texture(SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2D, sg_toBabylonUv(sg_uv0))).g;
float sg_n12_A = (texture(SampleTexture2D_ae061cbc8301d686a4cbfc6826975296_Texture_1_Texture2D, sg_toBabylonUv(sg_uv0))).a;
vec4 sg_n13_RGBA_raw = texture(SampleTexture2D_aef34a082e463b8992e5f66de0345979_Texture_1_Texture2D, sg_toBabylonUv(sg_uv0)); vec4 sg_n13_RGBA = vec4(sg_UnpackNormal(sg_n13_RGBA_raw), sg_n13_RGBA_raw.a);
vec4 sg_n18_RGBA = texture(SampleTexture2D_3ec74a86d8c1488d8ce597f8156fb7ab_Texture_1_Texture2D, sg_toBabylonUv(sg_uv0));
float sg_n22_A = sg_n18_RGBA.a;
float sg_n23_Out = Vector1_2EE2CB80;
vec2 sg_n24_Out = (Vector2_C848BFFB).xy;
vec4 sg_n25_Out = Color_A2AAE5B5;
float sg_n27_Out = (1.0 - sg_n12_A);
float sg_n28_Out = (sg_n0_Time * sg_n23_Out);
vec4 sg_n29_RGBA = texture(Texture2D_C69EB180, sg_toBabylonUv(sg_n7_Out));
float sg_n34_Out = fract(sg_n28_Out);
vec4 sg_n35_Out = (sg_n18_RGBA * sg_n29_RGBA);
float sg_n36_Out = (sg_n34_Out * 360.0);
vec2 sg_n37_Out_uv = (sg_uv0 - sg_n24_Out); float sg_n37_Out_s = sin((sg_n36_Out * (3.1415926 / 180.0))); float sg_n37_Out_c = cos((sg_n36_Out * (3.1415926 / 180.0))); vec3 sg_n37_Out_r3 = vec3(-sg_n37_Out_s, sg_n37_Out_c, sg_n37_Out_s); vec2 sg_n37_Out = (vec2(dot(sg_n37_Out_uv, sg_n37_Out_r3.yz), dot(sg_n37_Out_uv, sg_n37_Out_r3.xy)) + sg_n24_Out);
vec2 sg_n38_Out = (sg_n37_Out * vec2(4.0, 4.0) + vec2(0.0, 0.0));
float sg_n40_R = (texture(SampleTexture2D_e60950bba990008885c246fd6823bc78_Texture_1_Texture2D, sg_toBabylonUv(sg_n38_Out))).r;
vec4 sg_n44_Out = mix(sg_n25_Out, sg_n5_Out, vec4(sg_n40_R));
vec4 sg_n45_Out = mix(sg_n35_Out, sg_n44_Out, vec4(sg_n22_A));
surfaceAlbedo = (sg_n45_Out).xyz;
normalW = normalize(sg_TBN * (sg_n13_RGBA).xyz);
sg_Metallic = sg_n9_R;
sg_Smoothness = sg_n27_Out;
#endif
`,CUSTOM_FRAGMENT_UPDATE_METALLICROUGHNESS:(wgsl===true)?`
#ifdef PAINT1G_WANIM_SHADER
metallicRoughness.r = sg_Metallic;
metallicRoughness.g = 1.0 - sg_Smoothness;
#endif
`:`
#ifdef PAINT1G_WANIM_SHADER
metallicRoughness.r = sg_Metallic;
metallicRoughness.g = 1.0 - sg_Smoothness;
#endif
`,CUSTOM_FRAGMENT_BEFORE_FINALCOLORCOMPOSITION:(wgsl===true)?`
#ifdef PAINT1G_WANIM_SHADER
var sg_occlusion: f32 = sg_n10_G;
#ifndef UNLIT
#ifdef REFLECTION
finalIrradiance *= vec3f(sg_occlusion);
finalRadianceScaled *= vec3f(sg_occlusion);
#endif
#endif
finalAmbient *= vec3f(sg_occlusion);
#endif
`:`
#ifdef PAINT1G_WANIM_SHADER
float sg_occlusion = sg_n10_G;
#ifndef UNLIT
#ifdef REFLECTION
finalIrradiance.rgb *= vec3(sg_occlusion);
finalRadianceScaled *= vec3(sg_occlusion);
#endif
#endif
finalAmbient *= vec3(sg_occlusion);
#endif
`,"!aggShadow\\+\\=shadow;":(wgsl===true)?`
#ifdef PAINT1G_WANIM_SHADER
#ifdef LIGHTMAP
if (sg_lightmapAo < 0.5) { lightmapColor = vec4f(lightmapColor.rgb * sg_n10_G, lightmapColor.a); sg_lightmapAo = 1.0; }
#endif
#endif
aggShadow += shadow;
`:`
#ifdef PAINT1G_WANIM_SHADER
#ifdef LIGHTMAP
if (sg_lightmapAo < 0.5) { lightmapColor.rgb *= vec3(sg_n10_G); sg_lightmapAo = 1.0; }
#endif
#endif
aggShadow += shadow;
`}}return null}getUniforms(shaderLanguage){const wgsl=(shaderLanguage===BABYLON.ShaderLanguage.WGSL);this.vertexDefinitions=this.getCustomShaderMaterial().getCustomVertexCode(wgsl);this.fragmentDefinitions=(wgsl===true)?this.getCustomShaderMaterial().getCustomFragmentCode(wgsl):null;return this.getCustomShaderMaterial().getCustomUniforms(wgsl)}getSamplers(samplers){const customSamplers=this.getCustomShaderMaterial().getCustomSamplers();if(customSamplers!=null&&customSamplers.length>0)samplers.push(...customSamplers)}getAttributes(attributes,scene,mesh){const customAttributes=this.getCustomShaderMaterial().getCustomAttributes();if(customAttributes!=null&&customAttributes.length>0)attributes.push(...customAttributes)}prepareDefinesBeforeAttributes(defines,scene,mesh){if(!this.getIsEnabled())return;defines._needUVs=true}prepareDefines(defines,scene,mesh){if(!this.getIsEnabled())return;this.getCustomShaderMaterial().prepareCustomDefines(defines)}bindForSubMesh(uniformBuffer,scene,engine,subMesh){if(!this.getIsEnabled())return;this.getCustomShaderMaterial().updateCustomBindings(uniformBuffer)}}MY.Paint1G_WAnim_ShaderPlugin=Paint1G_WAnim_ShaderPlugin;TOOLKIT.SceneManager.RegisterClass("MY.Paint1G_WAnim_Shader",Paint1G_WAnim_Shader);TOOLKIT.SceneManager.RegisterClass("MY.Paint1G_WAnim_ShaderPlugin",Paint1G_WAnim_ShaderPlugin)})(MY||(MY={}))

