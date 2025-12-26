import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  title = 'ADN mutante';
  message = 'Descubra si su ADN es de mutante';
  textoResultadoMutante = '';

  form!: FormGroup;
  private fb = inject(FormBuilder);

  ngOnInit() {
    this.form = this.fb.group({
      matriz: this.fb.array([])
    });
    this.agregarFila();
    console.log('HomeComponent initialized');
  }

  get matriz(): FormArray {
    return this.form.get('matriz') as FormArray;
  }

  getFilaControls(index: number) {
    return (this.matriz.at(index) as FormArray).controls;
  }

  get columnCount(): number {
    return this.matriz.length ? (this.matriz.at(0) as FormArray).length : 0;
  }

  get columnIndexes(): number[] {
    return Array.from({ length: this.columnCount }, (_, i) => i);
  }

  nuevaFila(columnas = 3): FormArray {
    return this.fb.array(
      Array.from({ length: columnas }, () => new FormControl(''))
    );
  }

  agregarFila() {
    const cols = this.matriz.length
      ? (this.matriz.at(0) as FormArray).length
      : 3;
    this.matriz.push(this.nuevaFila(cols));
  }

  eliminarFila(i: number) {
    this.matriz.removeAt(i);
  }

  agregarColumna() {
    const controls = this.matriz.controls as FormArray[];
    controls.forEach(fila => {
      (fila as FormArray).push(new FormControl(''));
    });
  }

  eliminarColumna(index: number) {
    const controls = this.matriz.controls as FormArray[];
    controls.forEach((fila, rowIdx) => {
      const fa = fila as FormArray;
      if (index >= 0 && index < fa.length) {
        fa.removeAt(index);
      }
    });
  }

  validarSiMutante(): void {
    const matriz = this.form.value.matriz;
    console.log(matriz);
    const esMutante = this.isMutant(matriz);
    this.textoResultadoMutante = esMutante ? "Es un mutante" : "No es un mutante";
  }

  isMutant(matriz: string[][]): boolean {
    return this.validarADNPorFilas(matriz) || this.validarADNPorColumnas(matriz) || this.validarADNPorDiagonales(matriz);
  }

  validarADNPorFilas(matriz: string[][]): boolean {
    for (let i = 0; i < matriz[0].length; i++) {
      let contador = 1;
      for (let j = 0; j < matriz.length; j++) {
        const elemento = matriz[j][i];
        if (j < matriz.length - 1) {
          const siguiente = matriz[j + 1][i];
          if (elemento === siguiente && elemento !== '') {
            contador++;
            if (contador === 4) {
              return true;
            }
          } else {
            contador = 1;
          }
        }
      }
    }
    return false;
  }

  validarADNPorColumnas(matriz: string[][]): boolean {
    for (let i = 0; i < matriz.length; i++) {
      let contador = 1;
      for (let j = 0; j < matriz[0].length; j++) {
        const elemento = matriz[i][j];
        if (j < matriz[0].length - 1) {
          const siguiente = matriz[i][j + 1];
          if (elemento === siguiente && elemento !== '') {
            contador++;
            if (contador === 4) {
              return true;
            }
          } else {
            contador = 1;
          }
        }
      }
    }
    return false;
  }

  validarADNPorDiagonales(matriz: string[][]): boolean {
    const rows = matriz.length;
    if (!rows) return false;
    const cols = matriz[0].length;
    const need = 4;

    for (let col = 0; col < cols; col++) {
      if (this.revisarDiagonal(matriz, 0, col, 1, 1, need)) return true;
    }
    for (let row = 1; row < rows; row++) {
      if (this.revisarDiagonal(matriz, row, 0, 1, 1, need)) return true;
    }
    for (let col = 0; col < cols; col++) {
      if (this.revisarDiagonal(matriz, 0, col, 1, -1, need)) return true;
    }
    for (let row = 1; row < rows; row++) {
      if (this.revisarDiagonal(matriz, row, cols - 1, 1, -1, need)) return true;
    }
    return false;
  }

  private revisarDiagonal(matriz: string[][], si: number, sj: number, di: number, dj: number, need = 4): boolean {
    const rows = matriz.length;
    if (!rows) return false;
    const cols = matriz[0].length;

    let x = si;
    let y = sj;
    let prev = matriz[x][y];
    let count = 1;
    x += di;
    y += dj;
    while (x >= 0 && x < rows && y >= 0 && y < cols) {
      const cur = matriz[x][y];
      if (cur === prev && cur !== '') {
        count++;
        if (count >= need) return true;
      } else {
        prev = cur;
        count = 1;
      }
      x += di;
      y += dj;
    }
    return false;
  }


}
