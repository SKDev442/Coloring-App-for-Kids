import Home from './home';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Canvas from './canvas';

import Gallery from './gallery';
import About from './about';

export default function App() {
  return (
    <>
<BrowserRouter>

 <Routes>

   <Route path='/' element={<Home/>}/> 
   <Route path='/gallery' element={<Gallery/>}/> 
   <Route path='/canvas' element={<Canvas/>}/> 
   <Route path='/about' element={<About/>}/> 
 </Routes>
 
</BrowserRouter>
    </>
  );
}