import { Component, Input, OnInit } from '@angular/core'; // Adicionado Input
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; // Removemos ActivatedRoute
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSnackBarModule,
    MatIconModule
  ],
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.css']
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  isEditMode = false;

  // AULA 30: Recebendo o ID diretamente da Rota como Input!
  @Input() id?: string; 

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      category: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      description: ['', Validators.required],
      imagePath: ['']
    });
  }

  ngOnInit(): void {
    // Se o @Input id vier preenchido, é edição!
    if (this.id) {
      this.isEditMode = true;
      this.loadProduct(this.id);
    }
  }

  loadProduct(id: string): void {
    this.productService.getProduct(id).subscribe({
      next: (product) => {
        this.productForm.patchValue(product);
      },
      error: () => {
        this.snackBar.open('Erro ao carregar produto.', 'Fechar', { duration: 3000 });
        this.router.navigate(['/dashboard']);
      }
    });
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      const formValue = this.productForm.value;
      if (!formValue.imagePath) formValue.imagePath = 'assets/placeholder.png';

      if (this.isEditMode && this.id) {
    
        const updatedProduct = { ...formValue, id: this.id };
        
        this.productService.updateProduct(updatedProduct).subscribe({
          next: () => this.handleSuccess('Produto atualizado com sucesso!'),
          error: (err) => {
            console.error(err);
            this.handleError('Erro ao atualizar produto.');
          }
        });
      } else {

        this.productService.createProduct(formValue).subscribe({
          next: () => this.handleSuccess('Produto criado com sucesso!'),
          error: (err) => {
            console.error(err);
            this.handleError('erro ao criar produto.');
          }
        });
      }
    }
  }

  handleSuccess(msg: string): void {
    this.snackBar.open(msg, 'Fecha', { duration: 3000, horizontalPosition: 'right', verticalPosition: 'top' });
    this.router.navigate(['/dashboard']);
  }

  handleError(msg: string): void {
    this.snackBar.open(msg, 'Fecha', { duration: 3000 });
  }
}