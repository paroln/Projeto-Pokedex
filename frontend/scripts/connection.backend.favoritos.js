const API_URL = 'http://localhost:3000/api/favoritos';

export async function addFavorite(usuario_id, pokemon_id) {
    const response = await fetch (`${API_URL}/adicionar`,{
            method: 'POST',
            headers: {

                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                usuario_id: usuario_id,
                pokemon_id: pokemon_id
            })

        
        }

     );

        if (!response.ok) {
            throw new Error('Não foi possível adicionar o favorito');
        }

        const data = await response.json();
        return data;
}

export async function getFavorites(usuario_id) {
    const response = await fetch (`${API_URL}/listar/${usuario_id}`);
    if (!response.ok) {
        throw new Error('Não foi possível buscar os favoritos');
    }
    const data = await response.json();
    return data;
}


export async function removeFavorite(usuario_id, pokemon_id) {

      const response = await fetch (`${API_URL}/remover/${usuario_id}/${pokemon_id}`,{
        method: 'DELETE'
      });
    if (!response.ok) {
        throw new Error('Não foi possível remover o favorito');
    }
    const data = await response.json();
    return data;

}