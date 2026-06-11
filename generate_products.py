import json
import random

categories = ['Shirts', 'T-Shirts', 'Kurtas', 'Trousers', 'Sherwanis']
images = [
    'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?auto=format&fit=crop&q=85&w=900',
    'https://images.unsplash.com/photo-1604072366595-e75de92c5856?auto=format&fit=crop&q=85&w=900',
    'https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?auto=format&fit=crop&q=85&w=900',
    'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=85&w=900',
]

products = []
for i in range(1, 41):
    category = random.choice(categories)
    name = f'Exclusive {category} Design {i}'
    slug = f'exclusive-{category.lower().replace(" ", "-")}-design-{i}'
    price = random.randint(1500, 5000)
    originalPrice = price + random.randint(500, 1500)
    
    products.append({
        'id': f'{category.lower().replace(" ", "-")}-gen-{i}',
        'slug': slug,
        'name': name,
        'price': price,
        'formattedPrice': f'Rs. {price:,}',
        'originalPrice': f'Rs. {originalPrice:,}',
        'image': random.choice(images),
        'category': category,
        'description': f'A stunning exclusive {category} piece, perfect for festive and casual occasions.'
    })

with open('src/data/products.json', 'w') as f:
    json.dump(products, f, indent=2)
