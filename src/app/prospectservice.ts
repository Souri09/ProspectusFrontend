import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}
@Injectable({
  providedIn: 'root'
})
export class Prospectservice {


   private apiUrl='http://localhost:9090/test/';
      constructor(private http: HttpClient) {}

  getAllCollabs():Observable<any[]>{
    return this.http.get<any[]>(this.apiUrl+'getAllColaborators');
    console.log('Calling backend:', this.apiUrl + 'getAllColaborators');

  }
   
  addCollab(Collab: any): Observable<any>{
    return this.http.post(this.apiUrl+'addUser',Collab);
  }
    addCompany(Company: any): Observable<any>{
    return this.http.post(this.apiUrl+'addCompany',Company);
  }
    getAllCompanies():Observable<any[]>{
    return this.http.get<any[]>(this.apiUrl+'getAllCompanies');
  }
   importCompanies(file: File): Observable<any> {
    const formData: FormData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post(this.apiUrl+'importCsvCompanies', formData);
  }
addCompaniesToCollaborator(matricule: string, companyNames: any[]): Observable<any> {
  return this.http.post<any>(this.apiUrl + 'addCompaniesToCollaborator', companyNames, {
    params: { collaboratorMatricule: matricule }
  });
}
 updateCheck(denomination: string): Observable<any> {
  const params = new HttpParams().set('denomination', denomination);
  return this.http.put(this.apiUrl + 'check', null, { params });
}
addObjectiveToCollaborator(matricule: string, objective: any): Observable<any> {
  const params = new HttpParams().set('matricule', matricule);
  return this.http.put<any>(this.apiUrl + 'addObjectivesToCollaborator', objective, { params });
}
addObjective(objective: any): Observable<any> {
  return this.http.post<any>(this.apiUrl + 'addObjectif', objective);
}
getObjectifsByCollaborator(matricule: string): Observable<any[]> {
  return this.http.get<any[]>(this.apiUrl+'objectifs', {
    params: { matricule }
  });
}

getContactsByCollaborator(matricule: string): Observable<any[]> {
  return this.http.get<any[]>(this.apiUrl+'contacts', {
    params: { matricule }
  });
}
getCompaniesByCollaborator(matricule: string): Observable<any[]> {
  return this.http.get<any[]>(this.apiUrl+'getCompaniesByCollaborator', {
    params: { matricule }
  });
}


saveTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
}
logout(): void {
  localStorage.removeItem('accessToken');   // ✅ correspond à saveTokens
  localStorage.removeItem('refreshToken');  // ✅ correspond à saveTokens
}
  refreshToken(refreshToken: string): Observable<AuthResponse> {
  return this.http.post<AuthResponse>(this.apiUrl + 'refresh', {
    refresh: refreshToken // doit correspondre au backend
  });
}



getClientByEmail(email: string): Observable<any> {
  return this.http.get<any>(this.apiUrl + 'getClient', {
    params: { email }
  });
}
authenticate(email: string, password: string): Observable<{ accessToken: string; refreshToken: string }> {
  return this.http.post<{ accessToken: string; refreshToken: string }>(
    this.apiUrl + "authenticate",
    { email, password }
  );
}
getCollabByEmail(email: string): Observable<any> {
  return this.http.get<any>(this.apiUrl + 'getCollab', {
    params: { email }
  });
}
addClient(Client: any): Observable<any> {
  return this.http.post(this.apiUrl + 'addClient', Client);
}
getAssignedCollaborator(denomination: string): Observable<any> {
  return this.http.get<any>(this.apiUrl+'getAssignedCollab', {
    params: { denomination }
  });
}
// Dans ton service Prospectservice
getAffectationsByMatricule(matricule: string): Observable<any[]> {
  return this.http.get<any[]>(this.apiUrl + 'getAffectationsByMatricule', {
    params: { matricule }
  });
}
reserveCompany(denomination: string, collaboratorMatricule: string): Observable<any> {
  return this.http.put(this.apiUrl + 'reserve', null, {
    params: { 
      companyDenomination: denomination,
      collaboratorMatricule: collaboratorMatricule
    },
    observe: 'response',   // <-- pour récupérer le statut HTTP
  });
}

 updateCompany(company: any): Observable<any> {
    return this.http.put(this.apiUrl + 'updateCompany', company);
  }
  
deleteCollab(collaborator: any): Observable<any> {
  return this.http.request('delete', this.apiUrl + 'deleteCollaborator', {
    body: collaborator
  });
}
getAllProducts():Observable<any[]>{
    return this.http.get<any[]>(this.apiUrl+'getAllProducts');

  }
addProductsToCompany(denomination: string, productNames: string[]): Observable<any> {
  return this.http.post<any>(
    this.apiUrl + 'addProductsToCompany',
    productNames,
    {
      params: { denomination }
    }
  );
}

getProductsByCompany(denomination: string): Observable<any[]> {
  return this.http.get<any[]>(this.apiUrl + 'getProductsByCompany', {
    params: { denomination }
  });
}
addContactToCompany(denomination: string, contact: any): Observable<any> {
  return this.http.put<any>(
    this.apiUrl + 'addContactToCompany',
    contact, // corps de la requête
    {
      params: { denomination } // paramètre en query string
    }
  );
}
getContactssByCompany(denomination: string): Observable<any[]> {
  return this.http.get<any[]>(this.apiUrl + 'getContactsByCompany', {
    params: { denomination }
  });
}
addVisit(
  matricule: string,
  denomination: string,
  date: string,
  typeVisit: string
): Observable<any> {
  const params = new HttpParams()
    .set('matricule', matricule)
    .set('denomination', denomination)
    .set('date', date)
    .set('typeVisit', typeVisit);

  return this.http.post<any>(this.apiUrl + 'addVisit', null, { params });
}
getVisitsByCollab(matricule: string): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl+'getVisitsByCollab', {
      params: new HttpParams().set('matricule', matricule)
    });
  }
getAllVisits():Observable<any[]>{
  return this.http.get<any[]>(this.apiUrl+'getAllVisits');
}
}
