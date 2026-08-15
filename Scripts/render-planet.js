"use strict";

//------------------------------------------------- Vertex Shader
const vertexShaderSource = 
`
varying vec3 v_color;
attribute vec4 a_position;
void main(){
    gl_Position = a_position;
    v_color = gl_Position.xyz * 0.5 + 0.5;
}
 `;
//------------------------------------------------- Fragment Shader
const fragmentShaderSource = 
`
precision mediump float;

#define PI 3.14159265359

varying vec3 v_color;
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_waterLevel;
uniform float u_atmoLevel;
uniform float u_biomassLevel;
uniform float u_biodiversityLevel;
uniform float u_pollutionLevel;


const int MAX_MARCHING_STEPS = 255;
const float MIN_DIST = 0.;
const float MAX_DIST = 100.;
const float PRECISION = .001;




float random(vec2 uv){
    float randValue = fract(sin(dot(uv, vec2(12.9898,78.233))) * 43758.5453123);
    return randValue;
}

float noise(vec2 uv, vec2 scale){

    uv *= scale;

    vec2 i = floor(uv);
    vec2 f = fract(uv);

    float a = random(i);
    float b = random(i + vec2(1.,0.));
    float c = random(i + vec2(0.,1.));
    float d = random(i + vec2(1.,1.));

    vec2 u = smoothstep(0.,1.,f);

    float noise = 
        mix(a,b,u.x) +
        (c - a) * u.y * (1.0 - u.x) +
        (d - b) * u.x * u.y;
    
    return noise;
}

const int OCTAVES = 32;

float fbm(vec2 uv, vec2 scale, float lacunarity){
    float value = 0.;
    float amp = .5;
    float freq = 0.;
    vec2 localUV = uv;

    for(int i = 0; i < OCTAVES; i++){
        value += amp * noise(localUV, scale);
        localUV *= lacunarity;
        amp *= .5;
    }
    return value;
}

float sdSphere(vec3 p, float r){
    vec3 offset = vec3(0,0,-2);
    return length(p - offset) - r;
}

vec3 calcNormalV1(vec3 p, float r){
    float e = 0.0005;
    return normalize(vec3(
        sdSphere(vec3(p.x + e, p.y, p.z), r) - sdSphere(vec3(p.x - e, p.y, p.z), r),
        sdSphere(vec3(p.x, p.y + e, p.z), r) - sdSphere(vec3(p.x, p.y - e, p.z), r),
        sdSphere(vec3(p.x, p.y, p.z + e), r) - sdSphere(vec3(p.x, p.y, p.z - e), r)
    ));
}

vec3 calcNormalV2(vec3 p){
    vec2 e = vec2(1.0, -1.0) * 0.0005; // Epsilon
    float r = 1.; // Sphere rad
    return normalize(
        e.xyy * sdSphere(p + e.xyy, r) +
        e.yyx * sdSphere(p + e.yyx, r) +
        e.yxy * sdSphere(p + e.yxy, r) +
        e.xxx * sdSphere(p + e.xxx, r)
    );
}

float rayMarch(vec3 ro, vec3 rd, float start, float end,float radius){
    float depth = start;
    for (int i = 0; i < MAX_MARCHING_STEPS; i++){
        vec3 p = ro + depth * rd;
        float d = sdSphere(p,radius);
        depth += d;
        if (d < PRECISION || depth > end) break;
    }
    
    return depth;
}

void main()
{
    vec2 uv = vec2(v_color.xy);
    //Remap uv for funzies
    //uv = vec2(v_color.x,v_color.y * sin(v_color.y/v_color.x * 4. + (noise(vec2(v_color.xy),vec2(16.,8.)) + u_time) + noise(vec2(v_color.xy),vec2(24.,12.)) + 0.8 * u_time));
    uv -= .5; // Remap uv coordinates to screen center
    //uv.x *= 0.5; // Adjust aspect ratio

    vec3 ro = vec3(0,0,1.); // Ray origin (camera)
    vec3 rd = normalize(vec3(uv, -1));
    float d = rayMarch(ro,rd,MIN_DIST,MAX_DIST,1.); // Returns RayMarch distance

    vec4 col = vec4(1.,1.,1.,0.);
    //uv += mix(vec2(0.), vec2(noise(uv, vec2(48.,48.))), 0.122022);
    

    if (d > MAX_DIST){
        col = vec4(0.0); // Ray did not hit
        //col = vec4(vec3(0.,0.4,0.65) * vec3(0.3),0.5);
    }else{
        vec3 p = ro + rd * d;
        vec3 normal = calcNormalV1(p,1.);
        //col = vec3(0,0.23,1); // Ray hit something - in ~BLUE
        col = vec4(0.,0.4,0.65,1.);
        vec3 lightPos = vec3(2,4,8);
        vec3 lightDir = normalize(lightPos - p);
        
        float dif = clamp(dot(normal, lightDir),0.13,1.);
        col = vec4(vec3(dif),1.);
    }

    float atmo_blend = clamp(u_atmoLevel,0.,.75);
    vec4 diffuseShading = col;
    vec4 atmoCol = vec4(0.);

    d = rayMarch(ro,rd,MIN_DIST,MAX_DIST,mix(1.,1.4,atmo_blend)); // Set radius based on u_atmolevel
    if (d > MAX_DIST){
        atmoCol = vec4(0.);
    }else{
        vec3 p = ro + rd * d;
        vec3 normal = calcNormalV1(p,1.25);
        vec3 lightPos = vec3(2,4,8);
        vec3 lightDir = normalize(lightPos - p);
        float dif = clamp(dot(normal, lightDir),0.,.9);
        dif = pow(dif,2.);
        atmoCol = pow(vec4(vec3(2. * (sqrt(pow(uv.x,2.)+pow(uv.y,2.)))),1.),vec4(12.));
        atmoCol += vec4(dif);
        atmoCol *= vec4(0.4,0.75,1.,1.) * vec4(atmo_blend * 2.5);
        atmoCol *= vec4(pow(sqrt(pow(uv.x,2.)+pow(uv.y,2.)) * 2.5 ,4.) / 3.0);
    }

    vec4 metalShading = col * col + vec4(pow(col.x,42.));
    

    vec4 waterRender = vec4(1.);
    vec4 landRender = vec4(.76,.45,.35,1.);
    vec4 bioRender = vec4(.4,.7,.35,1.);

    landRender *= diffuseShading;
    waterRender *= metalShading;

    vec4 atmoColor = vec4(0.);

    atmoColor = vec4(vec3(
        2. * (sqrt(pow(uv.x,2.)+pow(uv.y,2.)))
    ),1.);

    vec2 sphereUV = mix(pow(atmoColor.xy,vec2(4.)) * uv,uv,0.5) + vec2(u_time / 120.,u_time / 427.) / 6.; // Hardcoded rotation rate - fix when allowing framerate adjustment

    
    if(atmoColor.x < clamp(mix(0.725,1.15,u_atmoLevel),0.,1.)){
        atmoColor = atmoColor;
    }else{
        //atmoColor = vec4(0,0,0,0);
    }

    atmoColor = vec4(pow(atmoColor.x,.1415)) * vec4(0.4,0.75,1.,1.) * vec4(u_atmoLevel * 2.);


    float waterNoise = fbm(sphereUV, vec2(18.), 2.8);
    
    waterRender *= mix(vec4(0.,0.6,0.7,1.),vec4(0.2,0.2,0.6,1.),clamp(pow(waterNoise,0.75),0.,1.));

    //landRender = mix(landRender,landRender * vec4(vec3((noise(sphereUV, vec2(142.,160.))+ noise(sphereUV, vec2(86.,79.)) + noise(sphereUV, vec2(386.,389.))) / 3. + 0.5),1.), 0.25);
    landRender = mix(landRender,landRender * vec4(vec3(fbm(sphereUV, vec2(24.), 3.)),1.), 0.3);

    float water_blend = clamp(pow((u_waterLevel * 1.15 + waterNoise),28.),0.,1.);

    col = mix(landRender, waterRender, water_blend);
    col += atmoCol;

    gl_FragColor = col; // Shader Output
}
`;

//------------------------------------------------- u_time Declaration
let u_time = 0;

//------------------------------------------------- Main Function Call & Declaration

function initPlanetRender(){
    const canvas = document.querySelector("#gl-canvas");
    const gl = canvas.getContext("webgl");
    if(!gl){
        alert("WebGL failed to initialize.");
    }

    const vertexShader = createShader(gl,gl.VERTEX_SHADER,vertexShaderSource);
    const fragmentShader = createShader(gl,gl.FRAGMENT_SHADER,fragmentShaderSource);

    const shaderProgram = createProgram(gl, vertexShader, fragmentShader);

    //get The attribute location of vertex position
    const positionAttributeLocation = gl.getAttribLocation(shaderProgram, "a_position");
    const timeUniformLocation = gl.getUniformLocation(shaderProgram, "u_time");
    const waterLevelUniformLocation = gl.getUniformLocation(shaderProgram, "u_waterLevel");
    const atmoLevelUniformLocation = gl.getUniformLocation(shaderProgram, "u_atmoLevel");
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = [
            -1,-1,
            1,-1,
            1,1,
            1,1,
            -1,1,
            -1,-1,
        ];
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height);

    gl.clearColor(1,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.enable

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);

    const size = 2;
    const type = gl.FLOAT;
    const normalize = false;
    const stride = 0;
    const offset = 0;
    gl.vertexAttribPointer(
        positionAttributeLocation, size, type, normalize, stride, offset);

    setInterval(renderScene,tickRate / 2, gl, shaderProgram, timeUniformLocation, waterLevelUniformLocation, atmoLevelUniformLocation);

}

//------------------------------------------------- Render Scene Update Function Declaration

function renderScene(gl, shaderProgram, timeUniformLocation,waterLevelUniformLocation, atmoLevelUniformLocation){

    gl.clearColor(1,0,0,0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    u_time += (1.0/30.0);
    gl.useProgram(shaderProgram);
    gl.uniform1f(timeUniformLocation, u_time);
    gl.uniform1f(waterLevelUniformLocation,gameState.worldResources.get("water") / 1420);
    //gl.uniform1f(waterLevelUniformLocation,0.25);
    gl.uniform1f(atmoLevelUniformLocation,gameState.worldResources.get("atmosphere") / 1000);
    const primitiveType = gl.TRIANGLES;
    const offset = 0;
    const count = 6;
    gl.drawArrays(primitiveType, offset, count);
}

//------------------------------------------------- Create Shader Function Declaration

function createShader(gl, type, source){
    let shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if(gl.getShaderParameter(shader, gl.COMPILE_STATUS)){
        return shader;
    }

    alert(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
}

//------------------------------------------------- Create Shader Program Function Declaration

function createProgram(gl, vertexShader, fragmentShader){
    let program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if(gl.getProgramParameter(program,gl.LINK_STATUS)){
        return program;
    }

    alert(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
}