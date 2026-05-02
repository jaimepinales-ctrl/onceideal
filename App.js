import React, { useState } from ‘react’;
import {
View, Text, TouchableOpacity, Image, ScrollView,
TextInput, Modal, ActivityIndicator, Alert,
StyleSheet, SafeAreaView, Dimensions,
} from ‘react-native’;
import * as ImagePicker from ‘expo-image-picker’;
import * as Clipboard from ‘expo-clipboard’;

const GREEN = ‘#4ade80’;
const DIM   = ‘#86efac’;
const DARK  = ‘#0d1a0d’;
const BG    = ‘#061206’;

const POSITIONS = [
{ id: ‘gk’,  label: ‘POR’, x: 0.50, y: 0.89 },
{ id: ‘lb’,  label: ‘LI’,  x: 0.13, y: 0.74 },
{ id: ‘cb1’, label: ‘DFC’, x: 0.35, y: 0.74 },
{ id: ‘cb2’, label: ‘DFC’, x: 0.65, y: 0.74 },
{ id: ‘rb’,  label: ‘LD’,  x: 0.87, y: 0.74 },
{ id: ‘cm1’, label: ‘MC’,  x: 0.23, y: 0.54 },
{ id: ‘cm2’, label: ‘MC’,  x: 0.50, y: 0.51 },
{ id: ‘cm3’, label: ‘MC’,  x: 0.77, y: 0.54 },
{ id: ‘lw’,  label: ‘EXI’, x: 0.15, y: 0.26 },
{ id: ‘st’,  label: ‘DC’,  x: 0.50, y: 0.18 },
{ id: ‘rw’,  label: ‘EXD’, x: 0.85, y: 0.26 },
];

async function buscarFotos(nombre) {
try {
const res = await fetch(‘https://api.anthropic.com/v1/messages’, {
method: ‘POST’,
headers: { ‘Content-Type’: ‘application/json’ },
body: JSON.stringify({
model: ‘claude-sonnet-4-20250514’,
max_tokens: 2048,
tools: [{ type: ‘web_search_20250305’, name: ‘web_search’ }],
messages: [{
role: ‘user’,
content: ‘Search for portrait photos of footballer “’ + nombre + ‘”. Find 6 direct image URLs (.jpg .jpeg .png .webp) from public sources like Wikipedia Commons, UEFA, FIFA, TheSportsDB. Return ONLY a JSON array, no markdown: [{“title”:“Source”,“url”:“https://…jpg”},…]’,
}],
}),
});
const data = await res.json();
const txt = (data.content || []).map(function(b) { return b.text || ‘’; }).join(’’);
const m = txt.match(/[[\s\S]*?]/);
if (!m) return [];
return JSON.parse(m[0]).filter(function(x) { return x.url && x.url.startsWith(‘http’); });
} catch (e) { return []; }
}

function Spot(props) {
var pos = props.pos;
var player = props.player;
var pw = props.pw;
var ph = props.ph;
var onPress = props.onPress;
var SIZE = 44;
var cx = pos.x * pw - SIZE / 2;
var cy = pos.y * ph - SIZE / 2;
var has = !!player;
var apellido = has ? player.name.split(’ ‘).slice(-1)[0].toUpperCase() : pos.label;
return (
<TouchableOpacity onPress={onPress} activeOpacity={0.75} style={[ss.spot, { left: cx, top: cy }]}>
<View style={[ss.avatar, has && ss.avatarOn]}>
{has && player.photo
? <Image source={{ uri: player.photo }} style={ss.photo} />
: has
? <Text style={{ fontSize: 18 }}>{‘⚽’}</Text>
: <Text style={ss.plus}>{’+’}</Text>
}
</View>
<View style={[ss.badge, has && ss.badgeOn]}>
<Text style={[ss.badgeTxt, has && ss.badgeTxtOn]} numberOfLines={1}>{apellido}</Text>
</View>
</TouchableOpacity>
);
}

function Campo(props) {
var players = props.players;
var onPress = props.onPress;
var SW = Dimensions.get(‘window’).width - 40;
var SH = SW * 1.55;
return (
<View style={[ss.campo, { width: SW, height: SH }]}>
{Array.from({ length: 18 }).map(function(_, i) {
return (
<View key={i} style={{
position: ‘absolute’, left: 0, right: 0,
top: (SH / 18) * i, height: SH / 18,
backgroundColor: i % 2 === 0 ? ‘#16a34a’ : ‘#15803d’,
}} />
);
})}
<View style={{ position: ‘absolute’, top: 8, left: 8, right: 8, bottom: 8, borderWidth: 1.5, borderColor: ‘rgba(255,255,255,0.65)’, backgroundColor: ‘transparent’ }} />
<View style={{ position: ‘absolute’, top: SH * 0.5, left: 8, right: 8, height: 1.5, backgroundColor: ‘rgba(255,255,255,0.65)’ }} />
<View style={{ position: ‘absolute’, top: SH * 0.5 - SW * 0.17, left: SW / 2 - SW * 0.17, width: SW * 0.34, height: SW * 0.34, borderRadius: SW * 0.17, borderWidth: 1.5, borderColor: ‘rgba(255,255,255,0.65)’, backgroundColor: ‘transparent’ }} />
<View style={{ position: ‘absolute’, top: SH * 0.5 - 3, left: SW / 2 - 3, width: 6, height: 6, borderRadius: 3, backgroundColor: ‘rgba(255,255,255,0.65)’ }} />
<View style={{ position: ‘absolute’, top: 8, left: SW * 0.2, width: SW * 0.6, height: SH * 0.15, borderWidth: 1.5, borderColor: ‘rgba(255,255,255,0.65)’, borderTopWidth: 0, backgroundColor: ‘transparent’ }} />
<View style={{ position: ‘absolute’, top: 8, left: SW * 0.34, width: SW * 0.32, height: SH * 0.06, borderWidth: 1.5, borderColor: ‘rgba(255,255,255,0.65)’, borderTopWidth: 0, backgroundColor: ‘transparent’ }} />
<View style={{ position: ‘absolute’, bottom: 8, left: SW * 0.2, width: SW * 0.6, height: SH * 0.15, borderWidth: 1.5, borderColor: ‘rgba(255,255,255,0.65)’, borderBottomWidth: 0, backgroundColor: ‘transparent’ }} />
<View style={{ position: ‘absolute’, bottom: 8, left: SW * 0.34, width: SW * 0.32, height: SH * 0.06, borderWidth: 1.5, borderColor: ‘rgba(255,255,255,0.65)’, borderBottomWidth: 0, backgroundColor: ‘transparent’ }} />
<View style={{ position: ‘absolute’, top: 2, left: SW * 0.38, width: SW * 0.24, height: 8, borderWidth: 1.5, borderColor: ‘rgba(255,255,255,0.85)’, borderTopWidth: 0, backgroundColor: ‘transparent’ }} />
<View style={{ position: ‘absolute’, bottom: 2, left: SW * 0.38, width: SW * 0.24, height: 8, borderWidth: 1.5, borderColor: ‘rgba(255,255,255,0.85)’, borderBottomWidth: 0, backgroundColor: ‘transparent’ }} />
{POSITIONS.map(function(pos) {
return <Spot key={pos.id} pos={pos} player={players[pos.id]} pw={SW} ph={SH} onPress={function() { onPress(pos); }} />;
})}
</View>
);
}

function JugadorModal(props) {
var visible = props.visible;
var position = props.position;
var onClose = props.onClose;
var onConfirm = props.onConfirm;

var [nombre, setNombre]     = useState(’’);
var [pname, setPname]       = useState(’’);
var [paso, setPaso]         = useState(‘nombre’);
var [fotos, setFotos]       = useState([]);
var [sel, setSel]           = useState(null);
var [errImg, setErrImg]     = useState({});
var [err, setErr]           = useState(’’);
var [cargando, setCargando] = useState(false);

function reset() {
setNombre(’’); setPname(’’); setPaso(‘nombre’);
setFotos([]); setSel(null); setErrImg({}); setErr(’’); setCargando(false);
}
function cerrar() { reset(); onClose(); }
function listo(photo) { onConfirm({ name: pname, photo: photo || null }); reset(); }

async function buscar(n) {
setPname(n); setPaso(‘buscando’); setCargando(true);
setFotos([]); setSel(null); setErrImg({}); setErr(’’);
var found = await buscarFotos(n);
setFotos(found);
if (!found.length) setErr(‘No encontre fotos. Elige otra opcion.’);
setCargando(false);
setPaso(‘fotos’);
}

async function elegirGaleria() {
var perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
if (perm.status !== ‘granted’) {
Alert.alert(‘Permiso necesario’, ‘Activa el acceso a tu galeria en Configuracion.’);
return;
}
var r = await ImagePicker.launchImageLibraryAsync({
mediaTypes: ImagePicker.MediaTypeOptions.Images,
allowsEditing: true, aspect: [1, 1], quality: 0.8,
});
if (!r.canceled && r.assets && r.assets[0]) listo(r.assets[0].uri);
}

async function pegarPortapapeles() {
try {
var tiene = await Clipboard.hasImageAsync();
if (tiene) {
var img = await Clipboard.getImageAsync({ format: ‘jpeg’ });
if (img && img.data) { listo(‘data:image/jpeg;base64,’ + img.data); return; }
}
Alert.alert(
‘Sin imagen copiada’,
‘1. Abre Chrome o Safari\n2. Busca la foto del jugador\n3. Manten presionada la foto\n4. Toca “Copiar”\n5. Regresa aqui y toca este boton’,
[{ text: ‘Entendido’ }]
);
} catch (e) {
Alert.alert(‘Error’, ‘No se pudo acceder al portapapeles.’);
}
}

var visibles = fotos.filter(function(_, i) { return !errImg[i]; });

return (
<Modal visible={visible} animationType="slide" transparent onRequestClose={cerrar}>
<View style={ms.overlay}>
<View style={ms.sheet}>
<View style={ms.head}>
<Text style={ms.headTit}>
{paso === ‘nombre’ ? (’Posicion: ’ + position) : (pname || position)}
</Text>
<TouchableOpacity onPress={cerrar}>
<Text style={ms.x}>{‘X’}</Text>
</TouchableOpacity>
</View>

```
      <ScrollView showsVerticalScrollIndicator={false}>

        {paso === 'nombre' && (
          <View>
            <Text style={ms.label}>Nombre del jugador:</Text>
            <TextInput
              autoFocus
              value={nombre}
              onChangeText={setNombre}
              onSubmitEditing={function() { if (nombre.trim()) buscar(nombre.trim()); }}
              placeholder="Ej: Lionel Messi"
              placeholderTextColor="rgba(134,239,172,0.3)"
              style={ms.input}
              returnKeyType="search"
            />
            <TouchableOpacity
              onPress={function() { if (nombre.trim()) buscar(nombre.trim()); }}
              disabled={!nombre.trim()}
              style={[ms.btnOk, !nombre.trim() && ms.btnOff]}
            >
              <Text style={ms.btnOkTxt}>Buscar fotos</Text>
            </TouchableOpacity>
            <Text style={ms.hint}>Claude buscara fotos en internet automaticamente</Text>
          </View>
        )}

        {paso === 'buscando' && (
          <View style={ms.center}>
            <ActivityIndicator size="large" color={GREEN} />
            <Text style={[ms.label, { marginTop: 16, textAlign: 'center' }]}>Buscando fotos de</Text>
            <Text style={ms.bigName}>{pname}</Text>
            <Text style={ms.hint}>Unos segundos...</Text>
          </View>
        )}

        {paso === 'fotos' && (
          <View>
            {!!err && <View style={ms.errBox}><Text style={ms.errTxt}>{err}</Text></View>}

            {visibles.length > 0 && (
              <View>
                <Text style={ms.label}>Selecciona una foto:</Text>
                <View style={ms.grid}>
                  {fotos.map(function(f, i) {
                    if (errImg[i]) return null;
                    var on = sel && sel.url === f.url;
                    return (
                      <TouchableOpacity key={i} onPress={function() { setSel(f); }}
                        style={[ms.fotoCd, on && ms.fotoCdOn]}>
                        <Image source={{ uri: f.url }} style={ms.fotoImg}
                          onError={function() { setErrImg(function(p) { var n = Object.assign({}, p); n[i] = true; return n; }); }} />
                        {on && <View style={ms.tick}><Text style={ms.tickTxt}>{'ok'}</Text></View>}
                        <Text style={ms.fotoTit} numberOfLines={1}>{f.title}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={{ gap: 8, marginBottom: 16 }}>
              <TouchableOpacity onPress={pegarPortapapeles} style={ms.altBtn}>
                <Text style={ms.altBtnTxt}>Pegar imagen copiada</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={elegirGaleria} style={ms.altBtn}>
                <Text style={ms.altBtnTxt}>Elegir de mi galeria de fotos</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={function() { setPaso('nombre'); setFotos([]); setErr(''); setSel(null); }} style={ms.altBtn}>
                <Text style={ms.altBtnTxt}>Buscar con otro nombre</Text>
              </TouchableOpacity>
            </View>

            <View style={ms.row}>
              <TouchableOpacity onPress={function() { listo(null); }} style={ms.btnNo}>
                <Text style={ms.btnNoTxt}>Sin foto</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={function() { if (sel) listo(sel.url); }} disabled={!sel}
                style={[ms.btnOk, { flex: 2 }, !sel && ms.btnOff]}>
                <Text style={ms.btnOkTxt}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </ScrollView>
    </View>
  </View>
</Modal>
```

);
}

export default function App() {
var [players, setPlayers]     = useState({});
var [activePos, setActivePos] = useState(null);

function confirmar(data) {
if (!data.name || !data.name.trim()) return;
setPlayers(function(prev) {
var next = Object.assign({}, prev);
next[activePos.id] = { name: data.name, photo: data.photo };
return next;
});
setActivePos(null);
}

function limpiar() {
Alert.alert(‘Limpiar’, ‘Borrar todos los jugadores?’, [
{ text: ‘Cancelar’, style: ‘cancel’ },
{ text: ‘Limpiar’, style: ‘destructive’, onPress: function() { setPlayers({}); } },
]);
}

var llenos = Object.keys(players).length;

return (
<View style={gs.bg}>
<SafeAreaView style={{ flex: 1 }}>
<ScrollView contentContainerStyle={gs.scroll} showsVerticalScrollIndicator={false}>
<View style={gs.header}>
<Text style={gs.eyebrow}>Pizarra Tactica</Text>
<Text style={gs.title}>ONCE IDEAL</Text>
<View style={gs.pill}>
<Text style={gs.pillTxt}>{llenos + ‘/11 jugadores - 4-3-3’}</Text>
</View>
</View>
<Campo players={players} onPress={setActivePos} />
<Text style={gs.hint}>Toca una posicion para agregar un jugador</Text>
{llenos > 0 && (
<TouchableOpacity onPress={limpiar} style={gs.clearBtn}>
<Text style={gs.clearTxt}>Limpiar alineacion</Text>
</TouchableOpacity>
)}
</ScrollView>
</SafeAreaView>
<JugadorModal
visible={!!activePos}
position={activePos ? activePos.label : ‘’}
onClose={function() { setActivePos(null); }}
onConfirm={confirmar}
/>
</View>
);
}

const gs = StyleSheet.create({
bg:      { flex: 1, backgroundColor: BG },
scroll:  { alignItems: ‘center’, padding: 20, paddingBottom: 50 },
header:  { alignItems: ‘center’, marginBottom: 20 },
eyebrow: { color: GREEN, fontSize: 11, letterSpacing: 5, textTransform: ‘uppercase’, marginBottom: 4 },
title:   { color: ‘#fff’, fontSize: 36, fontWeight: ‘900’, letterSpacing: 3 },
pill:    { marginTop: 8, backgroundColor: ‘rgba(74,222,128,0.08)’, borderWidth: 1, borderColor: ‘rgba(74,222,128,0.18)’, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 20 },
pillTxt: { color: GREEN, fontSize: 12, letterSpacing: 1 },
hint:    { color: ‘rgba(134,239,172,0.45)’, fontSize: 12, letterSpacing: 1, textAlign: ‘center’, marginTop: 16, lineHeight: 20 },
clearBtn:{ marginTop: 14, backgroundColor: ‘rgba(239,68,68,0.08)’, borderWidth: 1, borderColor: ‘rgba(239,68,68,0.25)’, paddingHorizontal: 24, paddingVertical: 8, borderRadius: 20 },
clearTxt:{ color: ‘#f87171’, fontSize: 13 },
});

const ss = StyleSheet.create({
spot:      { position: ‘absolute’, alignItems: ‘center’, width: 60 },
avatar:    { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: ‘rgba(255,255,255,0.35)’, borderStyle: ‘dashed’, backgroundColor: ‘rgba(0,0,0,0.3)’, alignItems: ‘center’, justifyContent: ‘center’, overflow: ‘hidden’ },
avatarOn:  { borderColor: GREEN, borderStyle: ‘solid’, borderWidth: 2.5, backgroundColor: ‘#052e16’, shadowColor: GREEN, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 8 },
photo:     { width: ‘100%’, height: ‘100%’, resizeMode: ‘cover’ },
plus:      { fontSize: 18, color: ‘rgba(255,255,255,0.4)’ },
badge:     { marginTop: 3, backgroundColor: ‘rgba(0,0,0,0.55)’, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4, maxWidth: 60 },
badgeOn:   { backgroundColor: ‘rgba(74,222,128,0.92)’ },
badgeTxt:  { fontSize: 8, fontWeight: ‘800’, letterSpacing: 1, color: ‘rgba(255,255,255,0.75)’, textAlign: ‘center’ },
badgeTxtOn:{ color: ‘#052e16’ },
campo:     { borderRadius: 14, overflow: ‘hidden’, shadowColor: ‘#000’, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.6, shadowRadius: 20 },
});

const ms = StyleSheet.create({
overlay:   { flex: 1, backgroundColor: ‘rgba(0,0,0,0.85)’, justifyContent: ‘flex-end’ },
sheet:     { backgroundColor: ‘#182818’, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: ‘90%’, borderTopWidth: 1, borderColor: ‘rgba(74,222,128,0.25)’ },
head:      { flexDirection: ‘row’, justifyContent: ‘space-between’, alignItems: ‘center’, marginBottom: 20 },
headTit:   { color: GREEN, fontSize: 15, fontWeight: ‘800’, letterSpacing: 2, textTransform: ‘uppercase’ },
x:         { color: GREEN, fontSize: 22, paddingHorizontal: 8 },
label:     { color: DIM, fontSize: 14, marginBottom: 10 },
input:     { backgroundColor: ‘rgba(74,222,128,0.08)’, borderWidth: 1, borderColor: ‘rgba(74,222,128,0.32)’, borderRadius: 10, color: ‘#e8f5e9’, fontSize: 16, padding: 12, marginBottom: 14 },
btnOk:     { flex: 1, backgroundColor: GREEN, borderRadius: 10, padding: 14, alignItems: ‘center’ },
btnOkTxt:  { color: ‘#052e16’, fontWeight: ‘800’, fontSize: 14, letterSpacing: 2, textTransform: ‘uppercase’ },
btnOff:    { backgroundColor: ‘rgba(74,222,128,0.12)’ },
hint:      { color: ‘rgba(134,239,172,0.38)’, fontSize: 12, textAlign: ‘center’, marginTop: 10, lineHeight: 18 },
center:    { alignItems: ‘center’, paddingVertical: 40 },
bigName:   { color: ‘#fff’, fontWeight: ‘800’, fontSize: 18, marginTop: 4 },
errBox:    { backgroundColor: ‘rgba(239,68,68,0.07)’, borderRadius: 8, padding: 10, marginBottom: 14 },
errTxt:    { color: ‘#fca5a5’, fontSize: 13 },
grid:      { flexDirection: ‘row’, flexWrap: ‘wrap’, gap: 8, marginBottom: 16 },
fotoCd:    { width: ‘30%’, borderRadius: 8, overflow: ‘hidden’, borderWidth: 2, borderColor: ‘rgba(74,222,128,0.12)’, backgroundColor: DARK },
fotoCdOn:  { borderColor: GREEN },
fotoImg:   { width: ‘100%’, height: 70, resizeMode: ‘cover’ },
tick:      { position: ‘absolute’, top: 4, right: 4, backgroundColor: GREEN, borderRadius: 9, width: 18, height: 18, alignItems: ‘center’, justifyContent: ‘center’ },
tickTxt:   { color: ‘#052e16’, fontSize: 9, fontWeight: ‘900’ },
fotoTit:   { fontSize: 9, color: DIM, padding: 3 },
altBtn:    { flexDirection: ‘row’, alignItems: ‘center’, gap: 12, padding: 14, backgroundColor: ‘rgba(74,222,128,0.05)’, borderWidth: 1, borderColor: ‘rgba(74,222,128,0.16)’, borderRadius: 10, marginBottom: 8 },
altBtnTxt: { color: GREEN, fontSize: 14, fontWeight: ‘600’ },
row:       { flexDirection: ‘row’, gap: 10 },
btnNo:     { flex: 1, padding: 12, borderWidth: 1, borderColor: ‘rgba(74,222,128,0.22)’, borderRadius: 10, alignItems: ‘center’ },
btnNoTxt:  { color: ‘rgba(134,239,172,0.5)’, fontSize: 14 },
});
